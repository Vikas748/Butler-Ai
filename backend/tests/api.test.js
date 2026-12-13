process.env.NODE_ENV = 'test';

const { describe, it, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const db = require('../src/models');
const { createApp } = require('../src/index');
const RequestService = require('../src/services/request-service');
const { bootstrapDatabase } = require('../src/utils/bootstrap-db');

const app = createApp();

describe('Housekeeping Board API', () => {
    beforeEach(async () => {
        await db.sequelize.sync({ force: true });
        await db.Room.bulkCreate([
            {
                roomNumber: '101',
                floor: 1,
                type: 'Standard',
                status: 'occupied',
                guestName: 'Aarav',
                assignedCleaner: 'Meera',
                arrivingToday: false
            },
            {
                roomNumber: '102',
                floor: 1,
                type: 'Standard',
                status: 'ready',
                guestName: null,
                assignedCleaner: 'Rohan',
                arrivingToday: true
            },
            {
                roomNumber: '103',
                floor: 1,
                type: 'Deluxe',
                status: 'dirty',
                guestName: null,
                assignedCleaner: null,
                arrivingToday: false
            }
        ]);
    });

    after(async () => {
        await db.sequelize.close();
    });

    it('lists rooms grouped by status with arrivingToday rooms first', async () => {
        const res = await request(app).get('/api/v1/rooms');

        assert.equal(res.status, 200);
        assert.equal(res.body.success, true);
        assert.equal(res.body.data.rooms.length, 3);
        assert.equal(res.body.data.rooms[0].roomNumber, '102');
        assert.equal(res.body.data.grouped.occupied.length, 1);
        assert.equal(res.body.data.grouped.ready.length, 1);
        assert.equal(res.body.data.grouped.dirty.length, 1);
    });

    it('rejects invalid room status query filter', async () => {
        const res = await request(app).get('/api/v1/rooms?status=invalid');
        assert.equal(res.status, 400);
        assert.equal(res.body.success, false);
    });

    it('moves room from occupied -> dirty on checkout -> ready when cleaning task completes', async () => {
        const room101 = await db.Room.findOne({ where: { roomNumber: '101' } });

        const checkoutRes = await request(app).post(`/api/v1/rooms/${room101.id}/checkout`);
        assert.equal(checkoutRes.status, 200);
        assert.equal(checkoutRes.body.data.room.status, 'dirty');
        assert.equal(checkoutRes.body.data.task.taskType, 'cleaning');
        assert.equal(checkoutRes.body.data.task.status, 'pending');

        const taskId = checkoutRes.body.data.task.id;

        const assignRes = await request(app)
            .patch(`/api/v1/rooms/${room101.id}/assign`)
            .send({ assignedCleaner: 'Manoj' });
        assert.equal(assignRes.status, 200);
        assert.equal(assignRes.body.data.assignedCleaner, 'Manoj');

        const completeRes = await request(app).patch(`/api/v1/tasks/${taskId}/complete`);
        assert.equal(completeRes.status, 200);
        assert.equal(completeRes.body.data.task.status, 'completed');
        assert.equal(completeRes.body.data.room.status, 'ready');
    });

    it('prevents checking out a room that is not occupied', async () => {
        const room102 = await db.Room.findOne({ where: { roomNumber: '102' } });
        const res = await request(app).post(`/api/v1/rooms/${room102.id}/checkout`);

        assert.equal(res.status, 400);
        assert.equal(res.body.success, false);
    });

    it('checks a guest into a ready room and rejects check-in on a dirty room', async () => {
        const room102 = await db.Room.findOne({ where: { roomNumber: '102' } });
        const room103 = await db.Room.findOne({ where: { roomNumber: '103' } });

        const okRes = await request(app)
            .post(`/api/v1/rooms/${room102.id}/checkin`)
            .send({ guestName: 'Karan Mehta' });

        assert.equal(okRes.status, 200);
        assert.equal(okRes.body.data.status, 'occupied');
        assert.equal(okRes.body.data.guestName, 'Karan Mehta');
        assert.equal(okRes.body.data.arrivingToday, false);

        const badRes = await request(app)
            .post(`/api/v1/rooms/${room103.id}/checkin`)
            .send({ guestName: 'Test Guest' });

        assert.equal(badRes.status, 400);
        assert.equal(badRes.body.success, false);
    });

    it('updates and clears room notes', async () => {
        const room101 = await db.Room.findOne({ where: { roomNumber: '101' } });

        const updateRes = await request(app)
            .patch(`/api/v1/rooms/${room101.id}/notes`)
            .send({ notes: 'Do not disturb until noon' });

        assert.equal(updateRes.status, 200);
        assert.equal(updateRes.body.data.notes, 'Do not disturb until noon');

        const clearRes = await request(app)
            .patch(`/api/v1/rooms/${room101.id}/notes`)
            .send({ notes: null });

        assert.equal(clearRes.status, 200);
        assert.equal(clearRes.body.data.notes, null);
    });

    it('creates tasks and room notes when AI parser succeeds', async () => {
        const fakeAi = async () => ({
            roomNumber: '101',
            needsReview: false,
            reviewReason: null,
            roomNote: 'Skip cleaning today',
            tasks: [{ title: 'Deliver extra towels', taskType: 'guest_request' }]
        });

        const service = new RequestService(fakeAi);
        const result = await service.submitGuestRequest({
            message: 'Room 101: Can I have extra towels, and please skip cleaning today.'
        });

        assert.equal(result.request.status, 'processed');
        assert.equal(result.createdTasks.length, 1);
        assert.equal(result.createdTasks[0].title, 'Deliver extra towels');
        assert.equal(result.room.notes, 'Skip cleaning today');
    });

    it('queues guest request for staff review when AI fails and allows manual resolution', async () => {
        const failingAi = async () => {
            throw new Error('Gemini rate limit exceeded');
        };

        const service = new RequestService(failingAi);
        const submitted = await service.submitGuestRequest({
            message: 'Need two more pillows in 101'
        });

        assert.equal(submitted.request.status, 'needs_review');
        assert.match(submitted.request.errorReason, /rate limit/i);

        const resolveRes = await request(app)
            .patch(`/api/v1/requests/${submitted.request.id}/resolve`)
            .send({
                roomNumber: '101',
                taskTitle: 'Deliver two pillows'
            });

        assert.equal(resolveRes.status, 200);
        assert.equal(resolveRes.body.data.request.status, 'resolved');
        assert.equal(resolveRes.body.data.createdTask.title, 'Deliver two pillows');
    });

    it('handles duplicate and out-of-order booking events accurately', async () => {
        const jsonl = [
            '{"event_id": "e1", "type": "checkout", "room": "101", "occurred_at": "2027-01-10T10:00:00Z"}',
            '{"event_id": "e1", "type": "checkout", "room": "101", "occurred_at": "2027-01-10T10:00:00Z"}',
            '{"event_id": "e2", "type": "checkin", "room": "102", "occurred_at": "2027-01-10T14:00:00Z"}',
            '{"event_id": "e3", "type": "checkout", "room": "102", "occurred_at": "2027-01-10T09:00:00Z"}'
        ].join('\n');

        const res = await request(app)
            .post('/api/v1/events')
            .send({ jsonl });

        assert.equal(res.status, 200);
        assert.equal(res.body.data.length, 4);
        assert.equal(res.body.data[0].applied, true);
        assert.equal(res.body.data[1].applied, false);
        assert.equal(res.body.data[2].applied, true);
        assert.equal(res.body.data[3].applied, false);

        const room101 = await db.Room.findOne({
            where: { roomNumber: '101' },
            include: ['tasks']
        });
        const room102 = await db.Room.findOne({
            where: { roomNumber: '102' },
            include: ['tasks']
        });

        assert.equal(room101.status, 'dirty');
        assert.equal(
            room101.tasks.filter((t) => t.taskType === 'cleaning' && t.status === 'pending').length,
            1
        );
        assert.equal(room102.status, 'occupied');
    });

    it('bootstraps 10 initial rooms idempotently when database is empty', async () => {
        await db.sequelize.sync({ force: true });
        await bootstrapDatabase();
        await bootstrapDatabase();

        const rooms = await db.Room.findAll();
        assert.equal(rooms.length, 10);
        assert.ok(rooms.some((r) => r.roomNumber === '101'));
        assert.ok(rooms.some((r) => r.roomNumber === '102'));
        assert.ok(rooms.some((r) => r.roomNumber === '103'));
    });
});

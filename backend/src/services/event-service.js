const { BookingEventRepository, RoomRepository, TaskRepository } = require('../repository');
const { sequelize } = require('../models');
const AppError = require('../utils/app-error');
const { ClientErrorCodes } = require('../utils/error-codes');

class EventService {
    constructor() {
        this.bookingEventRepository = new BookingEventRepository();
        this.roomRepository = new RoomRepository();
        this.taskRepository = new TaskRepository();
    }

    parseEventPayload(body) {
        if (Array.isArray(body)) {
            return body;
        }
        if (body && Array.isArray(body.events)) {
            return body.events;
        }
        if (body && typeof body.jsonl === 'string') {
            return body.jsonl
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => JSON.parse(line));
        }
        if (body && body.event_id) {
            return [body];
        }
        throw new AppError(
            'Provide an event object, an events array, or a jsonl string',
            ClientErrorCodes.BAD_REQUEST
        );
    }

    validateEvent(raw) {
        const eventId = raw.event_id ? String(raw.event_id).trim() : '';
        const eventType = raw.type ? String(raw.type).trim().toLowerCase() : '';
        const roomNumber = raw.room ? String(raw.room).trim() : '';
        const occurredAt = raw.occurred_at ? new Date(raw.occurred_at) : null;

        if (!eventId || !roomNumber || !['checkin', 'checkout'].includes(eventType)) {
            throw new AppError(
                'Each event requires event_id, room, occurred_at, and type (checkin|checkout)',
                ClientErrorCodes.BAD_REQUEST
            );
        }

        if (!occurredAt || Number.isNaN(occurredAt.getTime())) {
            throw new AppError(
                `Invalid occurred_at timestamp on event ${eventId}`,
                ClientErrorCodes.BAD_REQUEST
            );
        }

        return {
            eventId,
            eventType,
            roomNumber,
            occurredAt,
            guestName: raw.guest_name ? String(raw.guest_name).trim() : null
        };
    }

    async processSingleEvent(rawEvent) {
        const event = this.validateEvent(rawEvent);

        return sequelize.transaction(async (transaction) => {
            const existing = await this.bookingEventRepository.findByEventId(
                event.eventId,
                { transaction }
            );
            if (existing) {
                return {
                    eventId: event.eventId,
                    room: event.roomNumber,
                    type: event.eventType,
                    applied: false,
                    reason: 'Duplicate event_id ignored'
                };
            }

            const room = await this.roomRepository.findByRoomNumber(
                event.roomNumber,
                { transaction }
            );
            if (!room) {
                throw new AppError(
                    `Room ${event.roomNumber} not found for event ${event.eventId}`,
                    ClientErrorCodes.NOT_FOUND
                );
            }

            const isStale = room.lastEventAt && event.occurredAt <= new Date(room.lastEventAt);
            if (isStale) {
                await this.bookingEventRepository.create(
                    {
                        eventId: event.eventId,
                        eventType: event.eventType,
                        roomNumber: event.roomNumber,
                        occurredAt: event.occurredAt,
                        applied: false,
                        note: 'Ignored stale out-of-order event'
                    },
                    { transaction }
                );

                return {
                    eventId: event.eventId,
                    room: event.roomNumber,
                    type: event.eventType,
                    applied: false,
                    reason: 'Older than latest applied event for this room'
                };
            }

            if (event.eventType === 'checkout') {
                await room.update(
                    {
                        status: 'dirty',
                        guestName: null,
                        lastEventAt: event.occurredAt
                    },
                    { transaction }
                );

                const existingTask = await this.taskRepository.findPendingCleaningTask(
                    room.id,
                    { transaction }
                );
                if (!existingTask) {
                    await this.taskRepository.create(
                        {
                            roomId: room.id,
                            title: 'Turnover cleaning after checkout',
                            taskType: 'cleaning',
                            status: 'pending',
                            assignedTo: room.assignedCleaner || null
                        },
                        { transaction }
                    );
                }
            } else {
                await room.update(
                    {
                        status: 'occupied',
                        guestName: event.guestName || room.guestName || 'Checked-in guest',
                        arrivingToday: false,
                        lastEventAt: event.occurredAt
                    },
                    { transaction }
                );
            }

            await this.bookingEventRepository.create(
                {
                    eventId: event.eventId,
                    eventType: event.eventType,
                    roomNumber: event.roomNumber,
                    occurredAt: event.occurredAt,
                    applied: true,
                    note: 'Applied'
                },
                { transaction }
            );

            return {
                eventId: event.eventId,
                room: event.roomNumber,
                type: event.eventType,
                applied: true,
                reason: 'Applied'
            };
        });
    }

    async ingestEvents(body) {
        let events;
        try {
            events = this.parseEventPayload(body);
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError('Malformed JSONL event payload', ClientErrorCodes.BAD_REQUEST);
        }

        const results = [];
        for (const item of events) {
            const outcome = await this.processSingleEvent(item);
            results.push(outcome);
        }

        return results;
    }
}

module.exports = EventService;

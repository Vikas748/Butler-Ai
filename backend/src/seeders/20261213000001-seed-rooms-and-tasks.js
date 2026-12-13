'use strict';

const { INITIAL_ROOMS, INITIAL_TASKS } = require('../utils/seed-data');

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        await queryInterface.bulkInsert(
            'rooms',
            INITIAL_ROOMS.map((room) => ({
                ...room,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            }))
        );

        const rooms = await queryInterface.sequelize.query(
            'SELECT id, roomNumber FROM rooms;',
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        const roomByNumber = {};
        for (const room of rooms) {
            roomByNumber[room.roomNumber] = room;
        }

        await queryInterface.bulkInsert(
            'tasks',
            INITIAL_TASKS.map((task) => ({
                roomId: roomByNumber[task.roomNumber].id,
                title: task.title,
                taskType: task.taskType,
                status: task.status,
                assignedTo: task.assignedTo,
                notes: task.notes,
                completedAt: null,
                createdAt: now,
                updatedAt: now
            }))
        );
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('tasks', null, {});
        await queryInterface.bulkDelete('rooms', null, {});
    }
};

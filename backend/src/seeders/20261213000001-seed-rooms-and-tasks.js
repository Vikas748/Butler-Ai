'use strict';

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        await queryInterface.bulkInsert('rooms', [
            {
                roomNumber: '101',
                floor: 1,
                type: 'Standard Queen',
                status: 'occupied',
                guestName: 'Aarav Sharma',
                assignedCleaner: 'Meera',
                arrivingToday: false,
                notes: 'Late checkout requested if available',
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '102',
                floor: 1,
                type: 'Standard Queen',
                status: 'dirty',
                guestName: null,
                assignedCleaner: 'Rohan',
                arrivingToday: true,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '103',
                floor: 1,
                type: 'Deluxe King',
                status: 'ready',
                guestName: null,
                assignedCleaner: 'Manoj',
                arrivingToday: true,
                notes: 'VIP arrival at 2 PM',
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '104',
                floor: 1,
                type: 'Standard Twin',
                status: 'occupied',
                guestName: 'Priya Nair',
                assignedCleaner: null,
                arrivingToday: false,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '105',
                floor: 1,
                type: 'Deluxe King',
                status: 'dirty',
                guestName: null,
                assignedCleaner: null,
                arrivingToday: false,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '201',
                floor: 2,
                type: 'Suite',
                status: 'occupied',
                guestName: 'Daniel Weber',
                assignedCleaner: 'Meera',
                arrivingToday: false,
                notes: 'Allergic to feather pillows',
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '202',
                floor: 2,
                type: 'Deluxe King',
                status: 'ready',
                guestName: null,
                assignedCleaner: 'Rohan',
                arrivingToday: false,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '203',
                floor: 2,
                type: 'Standard Queen',
                status: 'dirty',
                guestName: null,
                assignedCleaner: 'Manoj',
                arrivingToday: true,
                notes: 'Needs fresh towels before 1 PM',
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '204',
                floor: 2,
                type: 'Standard Twin',
                status: 'ready',
                guestName: null,
                assignedCleaner: null,
                arrivingToday: true,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomNumber: '205',
                floor: 2,
                type: 'Suite',
                status: 'occupied',
                guestName: 'Elena Rossi',
                assignedCleaner: 'Manoj',
                arrivingToday: false,
                notes: null,
                lastEventAt: null,
                createdAt: now,
                updatedAt: now
            }
        ]);

        const rooms = await queryInterface.sequelize.query(
            'SELECT id, roomNumber, assignedCleaner FROM rooms;',
            { type: queryInterface.sequelize.QueryTypes.SELECT }
        );

        const roomByNumber = {};
        for (const room of rooms) {
            roomByNumber[room.roomNumber] = room;
        }

        await queryInterface.bulkInsert('tasks', [
            {
                roomId: roomByNumber['102'].id,
                title: 'Turnover cleaning after checkout',
                taskType: 'cleaning',
                status: 'pending',
                assignedTo: roomByNumber['102'].assignedCleaner,
                notes: 'Guest arriving today',
                completedAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomId: roomByNumber['105'].id,
                title: 'Turnover cleaning after checkout',
                taskType: 'cleaning',
                status: 'pending',
                assignedTo: null,
                notes: null,
                completedAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomId: roomByNumber['203'].id,
                title: 'Turnover cleaning after checkout',
                taskType: 'cleaning',
                status: 'pending',
                assignedTo: roomByNumber['203'].assignedCleaner,
                notes: 'Priority turnover',
                completedAt: null,
                createdAt: now,
                updatedAt: now
            },
            {
                roomId: roomByNumber['101'].id,
                title: 'Deliver extra water bottles',
                taskType: 'guest_request',
                status: 'pending',
                assignedTo: 'Meera',
                notes: 'Requested at front desk',
                completedAt: null,
                createdAt: now,
                updatedAt: now
            }
        ]);
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('tasks', null, {});
        await queryInterface.bulkDelete('rooms', null, {});
    }
};

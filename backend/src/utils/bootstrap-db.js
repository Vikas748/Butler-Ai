const db = require('../models');
const { INITIAL_ROOMS, INITIAL_TASKS } = require('./seed-data');

const bootstrapDatabase = async () => {
    await db.sequelize.sync();

    const roomCount = await db.Room.count();
    if (roomCount > 0) {
        return;
    }

    const createdRooms = await db.Room.bulkCreate(INITIAL_ROOMS, { returning: true });
    const roomByNumber = {};
    for (const room of createdRooms) {
        roomByNumber[room.roomNumber] = room;
    }

    const taskRows = INITIAL_TASKS
        .filter((task) => roomByNumber[task.roomNumber])
        .map((task) => ({
            roomId: roomByNumber[task.roomNumber].id,
            title: task.title,
            taskType: task.taskType,
            status: task.status,
            assignedTo: task.assignedTo,
            notes: task.notes
        }));

    if (taskRows.length > 0) {
        await db.Task.bulkCreate(taskRows);
    }

    console.log(`Seeded ${createdRooms.length} initial rooms and ${taskRows.length} tasks`);
};

module.exports = { bootstrapDatabase };

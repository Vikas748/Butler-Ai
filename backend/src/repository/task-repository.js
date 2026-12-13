const CrudRepository = require('./crud-repository');
const { Task, Room } = require('../models');

class TaskRepository extends CrudRepository {
    constructor() {
        super(Task);
    }

    async getAllTasks(filter = {}) {
        const where = {};
        if (filter.status) {
            where.status = filter.status;
        }
        if (filter.roomId) {
            where.roomId = filter.roomId;
        }

        return Task.findAll({
            where,
            include: [
                {
                    model: Room,
                    as: 'room',
                    attributes: ['id', 'roomNumber', 'status', 'arrivingToday']
                }
            ],
            order: [
                ['status', 'ASC'],
                ['createdAt', 'DESC']
            ]
        });
    }

    async findPendingCleaningTask(roomId, options = {}) {
        return Task.findOne({
            where: {
                roomId,
                taskType: 'cleaning',
                status: 'pending'
            },
            ...options
        });
    }

    async countPendingCleaningTasks(roomId, options = {}) {
        return Task.count({
            where: {
                roomId,
                taskType: 'cleaning',
                status: 'pending'
            },
            ...options
        });
    }
}

module.exports = TaskRepository;

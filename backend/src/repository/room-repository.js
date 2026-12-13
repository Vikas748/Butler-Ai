const CrudRepository = require('./crud-repository');
const { Room, Task, GuestRequest } = require('../models');

class RoomRepository extends CrudRepository {
    constructor() {
        super(Room);
    }

    async getAllWithDetails(filter = {}) {
        const where = {};
        if (filter.status) {
            where.status = filter.status;
        }

        return Room.findAll({
            where,
            include: [
                {
                    model: Task,
                    as: 'tasks',
                    separate: true,
                    order: [
                        ['status', 'ASC'],
                        ['createdAt', 'DESC']
                    ]
                }
            ],
            order: [
                ['arrivingToday', 'DESC'],
                ['roomNumber', 'ASC']
            ]
        });
    }

    async getByIdWithDetails(roomId, options = {}) {
        return Room.findByPk(roomId, {
            include: [
                {
                    model: Task,
                    as: 'tasks',
                    order: [
                        ['status', 'ASC'],
                        ['createdAt', 'DESC']
                    ]
                },
                {
                    model: GuestRequest,
                    as: 'requests',
                    order: [['createdAt', 'DESC']]
                }
            ],
            ...options
        });
    }

    async findByRoomNumber(roomNumber, options = {}) {
        return Room.findOne({
            where: { roomNumber: String(roomNumber).trim() },
            ...options
        });
    }
}

module.exports = RoomRepository;

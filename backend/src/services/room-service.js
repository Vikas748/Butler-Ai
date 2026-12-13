const CrudService = require('./crud-service');
const { RoomRepository, TaskRepository } = require('../repository');
const { sequelize, Task } = require('../models');
const AppError = require('../utils/app-error');
const { ClientErrorCodes } = require('../utils/error-codes');

class RoomService extends CrudService {
    constructor() {
        const roomRepository = new RoomRepository();
        super(roomRepository);
        this.roomRepository = roomRepository;
        this.taskRepository = new TaskRepository();
    }

    async getBoardRooms(filter = {}) {
        const rooms = await this.roomRepository.getAllWithDetails(filter);
        const grouped = {
            occupied: [],
            dirty: [],
            ready: []
        };

        for (const room of rooms) {
            if (grouped[room.status]) {
                grouped[room.status].push(room);
            }
        }

        return { rooms, grouped };
    }

    async getRoomDetails(roomId) {
        const room = await this.roomRepository.getByIdWithDetails(roomId);
        if (!room) {
            throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
        }
        return room;
    }

    async assignCleaner(roomId, cleanerName) {
        return sequelize.transaction(async (transaction) => {
            const room = await this.roomRepository.get(roomId, { transaction });
            if (!room) {
                throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
            }

            const cleanedName = cleanerName && String(cleanerName).trim()
                ? String(cleanerName).trim()
                : null;

            await room.update({ assignedCleaner: cleanedName }, { transaction });

            await Task.update(
                { assignedTo: cleanedName },
                {
                    where: {
                        roomId: room.id,
                        status: 'pending'
                    },
                    transaction
                }
            );

            return this.roomRepository.getByIdWithDetails(room.id, { transaction });
        });
    }

    async updateNotes(roomId, notes) {
        const room = await this.roomRepository.get(roomId);
        if (!room) {
            throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
        }

        const cleanedNotes = notes && String(notes).trim()
            ? String(notes).trim()
            : null;

        await room.update({ notes: cleanedNotes });
        return this.roomRepository.getByIdWithDetails(room.id);
    }

    async checkinRoom(roomId, guestName) {
        return sequelize.transaction(async (transaction) => {
            const room = await this.roomRepository.get(roomId, { transaction });
            if (!room) {
                throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
            }

            if (room.status !== 'ready') {
                throw new AppError(
                    'Only a ready room can be checked into',
                    ClientErrorCodes.BAD_REQUEST
                );
            }

            const cleanGuest = String(guestName || '').trim();
            if (!cleanGuest) {
                throw new AppError('Guest name is required for check-in', ClientErrorCodes.BAD_REQUEST);
            }

            await room.update(
                {
                    status: 'occupied',
                    guestName: cleanGuest,
                    arrivingToday: false
                },
                { transaction }
            );

            return this.roomRepository.getByIdWithDetails(room.id, { transaction });
        });
    }

    async checkoutRoom(roomId) {
        return sequelize.transaction(async (transaction) => {
            const room = await this.roomRepository.get(roomId, { transaction });
            if (!room) {
                throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
            }

            if (room.status !== 'occupied') {
                throw new AppError(
                    'Only an occupied room can be checked out',
                    ClientErrorCodes.BAD_REQUEST
                );
            }

            await room.update(
                {
                    status: 'dirty',
                    guestName: null
                },
                { transaction }
            );

            const existingCleaningTask = await this.taskRepository.findPendingCleaningTask(
                room.id,
                { transaction }
            );

            let task = existingCleaningTask;
            if (!task) {
                task = await this.taskRepository.create(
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

            const updatedRoom = await this.roomRepository.getByIdWithDetails(room.id, { transaction });
            return { room: updatedRoom, task };
        });
    }

    async markRoomCleaned(roomId) {
        return sequelize.transaction(async (transaction) => {
            const room = await this.roomRepository.get(roomId, { transaction });
            if (!room) {
                throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
            }

            if (room.status === 'occupied') {
                throw new AppError(
                    'Check the guest out before marking an occupied room ready',
                    ClientErrorCodes.BAD_REQUEST
                );
            }

            await Task.update(
                {
                    status: 'completed',
                    completedAt: new Date()
                },
                {
                    where: {
                        roomId: room.id,
                        taskType: 'cleaning',
                        status: 'pending'
                    },
                    transaction
                }
            );

            await room.update({ status: 'ready' }, { transaction });
            return this.roomRepository.getByIdWithDetails(room.id, { transaction });
        });
    }
}

module.exports = RoomService;

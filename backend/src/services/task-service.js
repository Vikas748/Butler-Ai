const CrudService = require('./crud-service');
const { TaskRepository, RoomRepository } = require('../repository');
const { sequelize } = require('../models');
const AppError = require('../utils/app-error');
const { ClientErrorCodes } = require('../utils/error-codes');

class TaskService extends CrudService {
    constructor() {
        const taskRepository = new TaskRepository();
        super(taskRepository);
        this.taskRepository = taskRepository;
        this.roomRepository = new RoomRepository();
    }

    async getAllTasks(filter = {}) {
        return this.taskRepository.getAllTasks(filter);
    }

    async createTask(data) {
        const room = await this.roomRepository.get(data.roomId);
        if (!room) {
            throw new AppError('Room not found', ClientErrorCodes.NOT_FOUND);
        }

        return this.taskRepository.create({
            roomId: room.id,
            title: data.title.trim(),
            taskType: data.taskType || 'guest_request',
            status: 'pending',
            assignedTo: data.assignedTo ? data.assignedTo.trim() : room.assignedCleaner,
            notes: data.notes ? data.notes.trim() : null
        });
    }

    async completeTask(taskId) {
        return sequelize.transaction(async (transaction) => {
            const task = await this.taskRepository.get(taskId, { transaction });
            if (!task) {
                throw new AppError('Task not found', ClientErrorCodes.NOT_FOUND);
            }

            if (task.status === 'completed') {
                const room = await this.roomRepository.getByIdWithDetails(task.roomId, { transaction });
                return { task, room };
            }

            await task.update(
                {
                    status: 'completed',
                    completedAt: new Date()
                },
                { transaction }
            );

            const room = await this.roomRepository.get(task.roomId, { transaction });
            if (room && task.taskType === 'cleaning' && room.status === 'dirty') {
                const remainingCleaning = await this.taskRepository.countPendingCleaningTasks(
                    room.id,
                    { transaction }
                );
                if (remainingCleaning === 0) {
                    await room.update({ status: 'ready' }, { transaction });
                }
            }

            const updatedRoom = await this.roomRepository.getByIdWithDetails(task.roomId, { transaction });
            return { task, room: updatedRoom };
        });
    }
}

module.exports = TaskService;

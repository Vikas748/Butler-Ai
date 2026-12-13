const CrudService = require('./crud-service');
const { GuestRequestRepository, RoomRepository, TaskRepository } = require('../repository');
const { sequelize } = require('../models');
const { parseGuestRequestWithGemini } = require('./gemini-client');
const AppError = require('../utils/app-error');
const { ClientErrorCodes } = require('../utils/error-codes');

class RequestService extends CrudService {
    constructor(aiParser = parseGuestRequestWithGemini) {
        const guestRequestRepository = new GuestRequestRepository();
        super(guestRequestRepository);
        this.guestRequestRepository = guestRequestRepository;
        this.roomRepository = new RoomRepository();
        this.taskRepository = new TaskRepository();
        this.aiParser = aiParser;
    }

    async getAllRequests(filter = {}) {
        return this.guestRequestRepository.getAllWithRoom(filter);
    }

    async submitGuestRequest({ message, roomNumber }) {
        const rawMessage = String(message).trim();
        const hintedRoomNumber = roomNumber ? String(roomNumber).trim() : null;

        const rooms = await this.roomRepository.getAll();
        const knownRoomNumbers = rooms.map((r) => r.roomNumber);

        let parsed = null;
        let failureReason = null;

        try {
            parsed = await this.aiParser({
                rawMessage,
                knownRooms: knownRoomNumbers,
                hintedRoomNumber
            });
        } catch (error) {
            failureReason = error.message || 'AI parser failed';
        }

        const resolvedRoomNumber = parsed?.roomNumber
            ? String(parsed.roomNumber).trim()
            : hintedRoomNumber;

        const targetRoom = resolvedRoomNumber
            ? await this.roomRepository.findByRoomNumber(resolvedRoomNumber)
            : null;

        const tasks = Array.isArray(parsed?.tasks)
            ? parsed.tasks.filter((t) => t && typeof t.title === 'string' && t.title.trim())
            : [];
        const roomNote = parsed?.roomNote && typeof parsed.roomNote === 'string'
            ? parsed.roomNote.trim()
            : null;

        if (!failureReason && parsed?.needsReview) {
            failureReason = parsed.reviewReason || 'Request flagged as unclear by AI';
        } else if (!failureReason && !targetRoom) {
            failureReason = resolvedRoomNumber
                ? `Room ${resolvedRoomNumber} does not exist`
                : 'Could not identify which room this request is for';
        } else if (!failureReason && tasks.length === 0 && !roomNote) {
            failureReason = 'No actionable tasks or room notes found';
        }

        if (failureReason) {
            const saved = await this.guestRequestRepository.create({
                roomNumber: resolvedRoomNumber || null,
                roomId: targetRoom ? targetRoom.id : null,
                rawMessage,
                parsedSummary: parsed ? JSON.stringify(parsed) : null,
                status: 'needs_review',
                errorReason: failureReason
            });

            return {
                request: saved,
                room: targetRoom,
                createdTasks: []
            };
        }

        return sequelize.transaction(async (transaction) => {
            const createdTasks = [];
            for (const item of tasks) {
                const validType = item.taskType === 'maintenance' ? 'maintenance' : 'guest_request';
                const task = await this.taskRepository.create(
                    {
                        roomId: targetRoom.id,
                        title: item.title.trim(),
                        taskType: validType,
                        status: 'pending',
                        assignedTo: targetRoom.assignedCleaner || null,
                        notes: 'From guest request'
                    },
                    { transaction }
                );
                createdTasks.push(task);
            }

            if (roomNote) {
                const updatedNotes = targetRoom.notes
                    ? `${targetRoom.notes}\n${roomNote}`
                    : roomNote;
                await targetRoom.update({ notes: updatedNotes }, { transaction });
            }

            const summaryParts = [];
            if (createdTasks.length > 0) {
                summaryParts.push(`Tasks: ${createdTasks.map((t) => t.title).join(', ')}`);
            }
            if (roomNote) {
                summaryParts.push(`Note: ${roomNote}`);
            }

            const savedRequest = await this.guestRequestRepository.create(
                {
                    roomNumber: targetRoom.roomNumber,
                    roomId: targetRoom.id,
                    rawMessage,
                    parsedSummary: summaryParts.join(' | '),
                    status: 'processed',
                    errorReason: null
                },
                { transaction }
            );

            const updatedRoom = await this.roomRepository.getByIdWithDetails(
                targetRoom.id,
                { transaction }
            );

            return {
                request: savedRequest,
                room: updatedRoom,
                createdTasks
            };
        });
    }

    async resolveRequest(requestId, { roomNumber, taskTitle, roomNote, action = 'approve' }) {
        return sequelize.transaction(async (transaction) => {
            const guestRequest = await this.guestRequestRepository.get(requestId, { transaction });
            if (!guestRequest) {
                throw new AppError('Guest request not found', ClientErrorCodes.NOT_FOUND);
            }

            if (action === 'dismiss') {
                await guestRequest.update(
                    {
                        status: 'resolved',
                        parsedSummary: 'Dismissed by staff'
                    },
                    { transaction }
                );
                return { request: guestRequest, room: null, createdTask: null };
            }

            const targetRoomNumber = roomNumber ? String(roomNumber).trim() : guestRequest.roomNumber;
            if (!targetRoomNumber) {
                throw new AppError('Room number is required to resolve request', ClientErrorCodes.BAD_REQUEST);
            }

            const room = await this.roomRepository.findByRoomNumber(targetRoomNumber, { transaction });
            if (!room) {
                throw new AppError(`Room ${targetRoomNumber} not found`, ClientErrorCodes.NOT_FOUND);
            }

            const cleanTaskTitle = taskTitle && taskTitle.trim() ? taskTitle.trim() : null;
            const cleanNote = roomNote && roomNote.trim() ? roomNote.trim() : null;

            if (!cleanTaskTitle && !cleanNote) {
                throw new AppError(
                    'Provide a task title or a room note to resolve this request',
                    ClientErrorCodes.BAD_REQUEST
                );
            }

            let createdTask = null;
            if (cleanTaskTitle) {
                createdTask = await this.taskRepository.create(
                    {
                        roomId: room.id,
                        title: cleanTaskTitle,
                        taskType: 'guest_request',
                        status: 'pending',
                        assignedTo: room.assignedCleaner || null,
                        notes: 'Reviewed by staff'
                    },
                    { transaction }
                );
            }

            if (cleanNote) {
                const updatedNotes = room.notes ? `${room.notes}\n${cleanNote}` : cleanNote;
                await room.update({ notes: updatedNotes }, { transaction });
            }

            const summaryParts = [];
            if (cleanTaskTitle) summaryParts.push(`Task: ${cleanTaskTitle}`);
            if (cleanNote) summaryParts.push(`Note: ${cleanNote}`);

            await guestRequest.update(
                {
                    roomNumber: room.roomNumber,
                    roomId: room.id,
                    status: 'resolved',
                    parsedSummary: summaryParts.join(' | '),
                    errorReason: null
                },
                { transaction }
            );

            const updatedRoom = await this.roomRepository.getByIdWithDetails(room.id, { transaction });
            return { request: guestRequest, room: updatedRoom, createdTask };
        });
    }
}

module.exports = RequestService;

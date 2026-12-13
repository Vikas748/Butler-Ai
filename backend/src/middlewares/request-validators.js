const { ClientErrorCodes } = require('../utils/error-codes');

const VALID_ROOM_STATUSES = ['occupied', 'dirty', 'ready'];
const VALID_TASK_TYPES = ['cleaning', 'guest_request', 'maintenance'];

const validateRoomFilter = (req, res, next) => {
    const { status } = req.query;
    if (status && !VALID_ROOM_STATUSES.includes(status)) {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: `Invalid room status. Expected one of: ${VALID_ROOM_STATUSES.join(', ')}`,
            err: 'Invalid status query parameter'
        });
    }
    return next();
};

const validateAssignCleaner = (req, res, next) => {
    const { assignedCleaner } = req.body;
    if (assignedCleaner !== undefined && assignedCleaner !== null && typeof assignedCleaner !== 'string') {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: 'assignedCleaner must be a string or null',
            err: 'Invalid cleaner name'
        });
    }
    return next();
};

const validateCreateTask = (req, res, next) => {
    const { roomId, title, taskType } = req.body;
    if (!roomId || !title || typeof title !== 'string' || !title.trim()) {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: 'roomId and a non-empty title are required',
            err: 'Missing required fields'
        });
    }
    if (taskType && !VALID_TASK_TYPES.includes(taskType)) {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: `Invalid taskType. Expected one of: ${VALID_TASK_TYPES.join(', ')}`,
            err: 'Invalid taskType'
        });
    }
    return next();
};

const validateCreateGuestRequest = (req, res, next) => {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: 'Guest request message is required',
            err: 'Missing message field'
        });
    }
    return next();
};

const validateCheckin = (req, res, next) => {
    const { guestName } = req.body;
    if (!guestName || typeof guestName !== 'string' || !guestName.trim()) {
        return res.status(ClientErrorCodes.BAD_REQUEST).json({
            data: {},
            success: false,
            message: 'Guest name is required for check-in',
            err: 'Missing guestName field'
        });
    }
    return next();
};

module.exports = {
    validateRoomFilter,
    validateAssignCleaner,
    validateCheckin,
    validateCreateTask,
    validateCreateGuestRequest
};

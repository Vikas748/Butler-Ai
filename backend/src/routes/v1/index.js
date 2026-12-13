const express = require('express');
const { SuccessCodes } = require('../../utils/error-codes');
const { RequestValidators } = require('../../middlewares');
const RoomController = require('../../controllers/room-controller');
const TaskController = require('../../controllers/task-controller');
const RequestController = require('../../controllers/request-controller');
const EventController = require('../../controllers/event-controller');

const router = express.Router();

router.get('/health', (req, res) => {
    return res.status(SuccessCodes.OK).json({
        data: { status: 'ok' },
        success: true,
        message: 'Housekeeping API is running',
        err: {}
    });
});

router.get('/rooms', RequestValidators.validateRoomFilter, RoomController.getAll);
router.get('/rooms/:id', RoomController.get);
router.patch('/rooms/:id/assign', RequestValidators.validateAssignCleaner, RoomController.assignCleaner);
router.patch('/rooms/:id/notes', RequestValidators.validateUpdateNotes, RoomController.updateNotes);
router.post('/rooms/:id/checkin', RequestValidators.validateCheckin, RoomController.checkin);
router.post('/rooms/:id/checkout', RoomController.checkout);
router.post('/rooms/:id/cleaned', RoomController.markCleaned);

router.get('/tasks', TaskController.getAll);
router.post('/tasks', RequestValidators.validateCreateTask, TaskController.create);
router.patch('/tasks/:id/complete', TaskController.complete);

router.get('/requests', RequestController.getAll);
router.post('/requests', RequestValidators.validateCreateGuestRequest, RequestController.create);
router.patch('/requests/:id/resolve', RequestController.resolve);

router.post('/events', EventController.ingest);

module.exports = router;

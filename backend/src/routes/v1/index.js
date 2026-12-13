const express = require('express');
const { SuccessCodes } = require('../../utils/error-codes');
const { RequestValidators } = require('../../middlewares');
const RoomController = require('../../controllers/room-controller');
const TaskController = require('../../controllers/task-controller');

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
router.post('/rooms/:id/checkout', RoomController.checkout);
router.post('/rooms/:id/cleaned', RoomController.markCleaned);

router.get('/tasks', TaskController.getAll);
router.post('/tasks', RequestValidators.validateCreateTask, TaskController.create);
router.patch('/tasks/:id/complete', TaskController.complete);

module.exports = router;

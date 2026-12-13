const { TaskService } = require('../services');
const { SuccessCodes } = require('../utils/error-codes');
const { handleError } = require('../utils/controller-helpers');

const taskService = new TaskService();

const getAll = async (req, res) => {
    try {
        const tasks = await taskService.getAllTasks(req.query);
        return res.status(SuccessCodes.OK).json({
            data: tasks,
            success: true,
            message: 'Successfully fetched tasks',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to fetch tasks');
    }
};

const create = async (req, res) => {
    try {
        const task = await taskService.createTask(req.body);
        return res.status(SuccessCodes.CREATED).json({
            data: task,
            success: true,
            message: 'Successfully created task',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to create task');
    }
};

const complete = async (req, res) => {
    try {
        const result = await taskService.completeTask(req.params.id);
        return res.status(SuccessCodes.OK).json({
            data: result,
            success: true,
            message: 'Task marked as completed',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to complete task');
    }
};

module.exports = {
    getAll,
    create,
    complete
};

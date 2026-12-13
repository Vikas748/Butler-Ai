const { RequestService } = require('../services');
const { SuccessCodes } = require('../utils/error-codes');
const { handleError } = require('../utils/controller-helpers');

const requestService = new RequestService();

const getAll = async (req, res) => {
    try {
        const requests = await requestService.getAllRequests(req.query);
        return res.status(SuccessCodes.OK).json({
            data: requests,
            success: true,
            message: 'Successfully fetched guest requests',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to fetch guest requests');
    }
};

const create = async (req, res) => {
    try {
        const result = await requestService.submitGuestRequest({
            message: req.body.message,
            roomNumber: req.body.roomNumber
        });
        const statusCode = result.request.status === 'processed'
            ? SuccessCodes.CREATED
            : SuccessCodes.OK;

        const message = result.request.status === 'processed'
            ? 'Guest request processed and added to the board'
            : 'Guest request saved for staff review';

        return res.status(statusCode).json({
            data: result,
            success: true,
            message,
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to process guest request');
    }
};

const resolve = async (req, res) => {
    try {
        const result = await requestService.resolveRequest(req.params.id, req.body);
        return res.status(SuccessCodes.OK).json({
            data: result,
            success: true,
            message: 'Guest request resolved',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to resolve guest request');
    }
};

module.exports = {
    getAll,
    create,
    resolve
};

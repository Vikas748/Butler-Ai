const { RoomService } = require('../services');
const { SuccessCodes } = require('../utils/error-codes');
const { handleError } = require('../utils/controller-helpers');

const roomService = new RoomService();

const getAll = async (req, res) => {
    try {
        const result = await roomService.getBoardRooms(req.query);
        return res.status(SuccessCodes.OK).json({
            data: result,
            success: true,
            message: 'Successfully fetched rooms',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to fetch rooms');
    }
};

const get = async (req, res) => {
    try {
        const room = await roomService.getRoomDetails(req.params.id);
        return res.status(SuccessCodes.OK).json({
            data: room,
            success: true,
            message: 'Successfully fetched room details',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to fetch room details');
    }
};

const assignCleaner = async (req, res) => {
    try {
        const room = await roomService.assignCleaner(req.params.id, req.body.assignedCleaner);
        return res.status(SuccessCodes.OK).json({
            data: room,
            success: true,
            message: 'Cleaner assignment updated',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to assign cleaner');
    }
};

const updateNotes = async (req, res) => {
    try {
        const room = await roomService.updateNotes(req.params.id, req.body.notes);
        return res.status(SuccessCodes.OK).json({
            data: room,
            success: true,
            message: 'Room notes updated',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to update room notes');
    }
};

const checkin = async (req, res) => {
    try {
        const room = await roomService.checkinRoom(req.params.id, req.body.guestName);
        return res.status(SuccessCodes.OK).json({
            data: room,
            success: true,
            message: 'Guest checked in',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to check in guest');
    }
};

const checkout = async (req, res) => {
    try {
        const result = await roomService.checkoutRoom(req.params.id);
        return res.status(SuccessCodes.OK).json({
            data: result,
            success: true,
            message: 'Guest checked out and cleaning task created',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to check out room');
    }
};

const markCleaned = async (req, res) => {
    try {
        const room = await roomService.markRoomCleaned(req.params.id);
        return res.status(SuccessCodes.OK).json({
            data: room,
            success: true,
            message: 'Room marked as ready',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to mark room as cleaned');
    }
};

module.exports = {
    getAll,
    get,
    assignCleaner,
    updateNotes,
    checkin,
    checkout,
    markCleaned
};

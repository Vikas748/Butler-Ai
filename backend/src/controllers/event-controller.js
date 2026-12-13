const { EventService } = require('../services');
const { SuccessCodes } = require('../utils/error-codes');
const { handleError } = require('../utils/controller-helpers');

const eventService = new EventService();

const ingest = async (req, res) => {
    try {
        const results = await eventService.ingestEvents(req.body);
        return res.status(SuccessCodes.OK).json({
            data: results,
            success: true,
            message: 'Booking events processed',
            err: {}
        });
    } catch (error) {
        return handleError(res, error, 'Not able to process booking events');
    }
};

module.exports = { ingest };

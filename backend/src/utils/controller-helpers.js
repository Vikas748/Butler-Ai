const { ServerErrorCodes } = require('./error-codes');

const handleError = (res, error, fallbackMessage) => {
    const statusCode = error.statusCode || ServerErrorCodes.INTERNAL_SERVER_ERROR;
    const message = error.statusCode ? error.message : fallbackMessage;

    if (!error.statusCode) {
        console.error(error);
    }

    return res.status(statusCode).json({
        data: {},
        success: false,
        message,
        err: error.message
    });
};

module.exports = { handleError };

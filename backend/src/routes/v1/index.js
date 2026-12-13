const express = require('express');
const { SuccessCodes } = require('../../utils/error-codes');

const router = express.Router();

router.get('/health', (req, res) => {
    return res.status(SuccessCodes.OK).json({
        data: { status: 'ok' },
        success: true,
        message: 'Housekeeping API is running',
        err: {}
    });
});

module.exports = router;

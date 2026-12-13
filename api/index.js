const { createApp } = require('../backend/src/index');
const { bootstrapDatabase } = require('../backend/src/utils/bootstrap-db');

let bootstrapPromise = null;
const app = createApp();

module.exports = async (req, res) => {
    if (!bootstrapPromise) {
        bootstrapPromise = bootstrapDatabase().catch((err) => {
            bootstrapPromise = null;
            throw err;
        });
    }
    await bootstrapPromise;
    return app(req, res);
};

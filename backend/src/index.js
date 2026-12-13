const express = require('express');
const cors = require('cors');
const { PORT } = require('./config/serverConfig');
const ApiRoutes = require('./routes/index');

const createApp = () => {
    const app = express();
    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use('/api', ApiRoutes);
    return app;
};

const setupAndStartServer = async () => {
    const app = createApp();
    app.listen(PORT, () => {
        console.log(`Server started on PORT ${PORT}`);
    });
};

if (require.main === module) {
    setupAndStartServer();
}

module.exports = { createApp };

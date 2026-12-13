const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { PORT } = require('./config/serverConfig');
const ApiRoutes = require('./routes/index');
const { bootstrapDatabase } = require('./utils/bootstrap-db');

let bootstrapPromise = null;

const ensureBootstrapped = async () => {
    if (!bootstrapPromise) {
        bootstrapPromise = bootstrapDatabase().catch((err) => {
            bootstrapPromise = null;
            throw err;
        });
    }
    await bootstrapPromise;
};

const createApp = () => {
    const app = express();
    app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use(
        '/api',
        async (req, res, next) => {
            if (process.env.VERCEL && process.env.NODE_ENV !== 'test') {
                try {
                    await ensureBootstrapped();
                } catch (err) {
                    return next(err);
                }
            }
            return next();
        },
        ApiRoutes
    );

    const frontendDist = path.resolve(__dirname, '../../frontend/dist');
    const frontendIndex = path.join(frontendDist, 'index.html');
    if (!process.env.VERCEL && fs.existsSync(frontendIndex)) {
        app.use(express.static(frontendDist));
        app.use((req, res, next) => {
            if (req.method === 'GET' && !req.path.startsWith('/api')) {
                return res.sendFile(frontendIndex);
            }
            return next();
        });
    }

    return app;
};

const setupAndStartServer = async () => {
    await ensureBootstrapped();
    const app = createApp();
    app.listen(PORT, () => {
        console.log(`Server started on PORT ${PORT}`);
    });
};

if (require.main === module) {
    setupAndStartServer().catch((err) => {
        console.error('Failed to start server:', err);
        process.exit(1);
    });
}

const app = createApp();
app.createApp = createApp;

module.exports = app;

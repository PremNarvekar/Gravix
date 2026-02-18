/**
 * ─── Server Bootstrap ──────────────────────────────────────────────────────
 *
 * Entry point: connects to MongoDB, starts HTTP server, handles graceful
 * shutdown.
 *
 * SCALING NOTES:
 * • 10k users  → Single process, single server.
 * • 100k users → PM2 cluster mode (multiple processes) or multiple
 *                containers behind a load balancer.
 * • 1M users   → Kubernetes pod autoscaling, each module deployed as
 *                a separate service with independent scaling policies.
 */

const app = require('./app');
const connectDB = require('./shared/config/db');
const env = require('./shared/config/env');
const logger = require('./shared/utils/logger');
const activityRoutes = require('./modules/activity/activity.routes');

const PORT = env.PORT;

const startServer = async () => {
    // Connect to MongoDB
    await connectDB();

    // Routes
    app.use('/api/activity', activityRoutes);

    const server = app.listen(PORT, () => {
        logger.info(`🚀 Gravix Fitness API running on port ${PORT}`);
        logger.info(`📦 Environment: ${env.NODE_ENV}`);
        logger.info(`🔗 Health check: http://localhost:${PORT}/api/health`);
    });

    // ── Graceful Shutdown ───────────────────────────────────────────────────
    const gracefulShutdown = (signal) => {
        logger.info(`\n${signal} received. Shutting down gracefully…`);

        server.close(() => {
            logger.info('HTTP server closed.');

            const mongoose = require('mongoose');
            mongoose.connection.close(false, () => {
                logger.info('MongoDB connection closed.');
                process.exit(0);
            });
        });

        // Force exit after 10 seconds
        setTimeout(() => {
            logger.error('Forced shutdown after timeout.');
            process.exit(1);
        }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // ── Unhandled Errors ────────────────────────────────────────────────────
    process.on('unhandledRejection', (err) => {
        logger.error('UNHANDLED REJECTION:', err);
        server.close(() => process.exit(1));
    });

    process.on('uncaughtException', (err) => {
        logger.error('UNCAUGHT EXCEPTION:', err);
        process.exit(1);
    });
};

startServer();

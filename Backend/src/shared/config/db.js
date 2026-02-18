/**
 * ─── MongoDB Connection ────────────────────────────────────────────────────
 *
 * Mongoose connection with retry logic and event listeners.
 *
 * SCALING NOTES:
 * • 10k users  → Single replica set, default pool size (5-10).
 * • 100k users → Increase pool size, add read replicas, use connection string
 *                options (maxPoolSize=50).
 * • 1M users   → Sharded cluster, per-module DB connections, connection pooling
 *                via dedicated connection manager.
 */

const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

const connectDB = async () => {
    let retries = 0;

    while (retries < MAX_RETRIES) {
        try {
            const conn = await mongoose.connect(env.MONGO_URI, {
                // Mongoose 7+ no longer needs useNewUrlParser / useUnifiedTopology
            });

            logger.info(`✅ MongoDB connected: ${conn.connection.host}`);

            // ── Connection event listeners ────────────────────────────────────
            mongoose.connection.on('error', (err) => {
                logger.error(`MongoDB connection error: ${err.message}`);
            });

            mongoose.connection.on('disconnected', () => {
                logger.warn('MongoDB disconnected. Attempting reconnect…');
            });

            return conn;
        } catch (error) {
            retries += 1;
            logger.error(
                `❌ MongoDB connection failed (attempt ${retries}/${MAX_RETRIES}): ${error.message}`
            );

            if (retries >= MAX_RETRIES) {
                logger.error('Max retries reached. Exiting.');
                process.exit(1);
            }

            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        }
    }
};

module.exports = connectDB;

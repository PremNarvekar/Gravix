/**
 * ─── Logger ────────────────────────────────────────────────────────────────
 *
 * Simple structured console logger.
 * Drop-in replaceable with Winston or Pino when scaling up.
 *
 * SCALING NOTES:
 * • 10k users  → Console logging is fine.
 * • 100k users → Replace with Winston + file/cloud transport.
 * • 1M users   → Structured JSON logs → centralized aggregation (ELK / Datadog).
 */

const env = require('../config/env');

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };

const currentLevel =
    env.NODE_ENV === 'production' ? LOG_LEVELS.info : LOG_LEVELS.debug;

const timestamp = () => new Date().toISOString();

const logger = {
    error: (...args) => {
        if (currentLevel >= LOG_LEVELS.error) {
            console.error(`[${timestamp()}] [ERROR]`, ...args);
        }
    },
    warn: (...args) => {
        if (currentLevel >= LOG_LEVELS.warn) {
            console.warn(`[${timestamp()}] [WARN]`, ...args);
        }
    },
    info: (...args) => {
        if (currentLevel >= LOG_LEVELS.info) {
            console.log(`[${timestamp()}] [INFO]`, ...args);
        }
    },
    debug: (...args) => {
        if (currentLevel >= LOG_LEVELS.debug) {
            console.log(`[${timestamp()}] [DEBUG]`, ...args);
        }
    },
};

module.exports = logger;

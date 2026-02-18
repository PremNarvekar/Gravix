/**
 * ─── Centralized Error Handler ─────────────────────────────────────────────
 *
 * Custom AppError class + Express error-handling middleware.
 *
 * SCALING NOTES:
 * • 10k users  → Console-based error logging is sufficient.
 * • 100k users → Integrate with Sentry/Datadog for error tracking.
 * • 1M users   → Structured JSON logging + centralized log aggregation
 *                (ELK stack, CloudWatch).
 */

const logger = require('../utils/logger');

/**
 * Custom operational error class.
 * Extends Error with an HTTP status code and operational flag.
 */
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Express error-handling middleware.
 * Sends clean JSON responses and logs unexpected errors.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
    let error = { ...err, message: err.message };

    // ── Mongoose bad ObjectId ─────────────────────────────────────────────
    if (err.name === 'CastError') {
        error = new AppError(`Resource not found with id: ${err.value}`, 404);
    }

    // ── Mongoose duplicate key ────────────────────────────────────────────
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue).join(', ');
        error = new AppError(`Duplicate field value for: ${field}`, 400);
    }

    // ── Mongoose validation error ─────────────────────────────────────────
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        error = new AppError(`Validation failed: ${messages.join('. ')}`, 400);
    }

    // ── Log unexpected errors ─────────────────────────────────────────────
    if (!err.isOperational) {
        logger.error('UNEXPECTED ERROR:', err);
    }

    res.status(error.statusCode || 500).json({
        success: false,
        status: error.status || 'error',
        message: error.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = { AppError, errorHandler };

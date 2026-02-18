/**
 * ─── Rate Limiter ──────────────────────────────────────────────────────────
 *
 * Configurable rate-limiting middleware using express-rate-limit.
 *
 * SCALING NOTES:
 * • 10k users  → In-memory store (default) is fine for single-process.
 * • 100k users → Use rate-limit-redis for shared state across instances.
 * • 1M users   → API Gateway-level rate limiting (e.g. Kong, AWS API Gateway).
 */

const rateLimit = require('express-rate-limit');

/**
 * General API rate limiter – 100 requests per 15 min window.
 */
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.',
    },
});

/**
 * Auth-specific limiter – tighter to prevent brute force.
 * 20 requests per 15 min window.
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many auth attempts. Please try again later.',
    },
});

/**
 * AI-specific limiter – prevent abuse of expensive Gemini calls.
 * 10 requests per 15 min window.
 */
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'AI request limit reached. Please try again later.',
    },
});

module.exports = { generalLimiter, authLimiter, aiLimiter };

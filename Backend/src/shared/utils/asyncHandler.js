/**
 * ─── Async Handler ─────────────────────────────────────────────────────────
 *
 * Wraps async route handlers to automatically catch rejected promises
 * and forward them to the Express error handler.
 *
 * Usage:
 *   router.get('/items', asyncHandler(async (req, res) => { ... }));
 */

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

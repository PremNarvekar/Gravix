/**
 * ─── Auth Middleware ────────────────────────────────────────────────────────
 *
 * JWT verification and role-based access control.
 *
 * SCALING NOTES:
 * • 10k users  → JWT verification is stateless, scales naturally.
 * • 100k users → Add Redis-based token blacklist for logout/revocation.
 * • 1M users   → Centralized auth gateway (API Gateway) validates tokens
 *                before requests reach individual services.
 */

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../../modules/auth/User');
const { AppError } = require('./errorHandler');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protect routes – verifies JWT and attaches user to req.
 */
const protect = asyncHandler(async (req, _res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        throw new AppError('Not authorized – no token provided', 401);
    }

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            throw new AppError('User belonging to this token no longer exists', 401);
        }

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            throw new AppError('Not authorized – invalid token', 401);
        }
        if (error.name === 'TokenExpiredError') {
            throw new AppError('Not authorized – token expired', 401);
        }
        throw error;
    }
});

/**
 * Authorize by roles – e.g. authorize('admin')
 */
const authorize = (...roles) => {
    return (req, _res, next) => {
        if (!roles.includes(req.user.role)) {
            throw new AppError(
                `Role '${req.user.role}' is not authorized to access this route`,
                403
            );
        }
        next();
    };
};

/**
 * Authorize by subscription tier – e.g. requireSubscription('pro')
 */
const requireSubscription = (...tiers) => {
    return (req, _res, next) => {
        if (!tiers.includes(req.user.subscription)) {
            throw new AppError(
                `Subscription '${req.user.subscription}' does not have access. Required: ${tiers.join(' or ')}`,
                403
            );
        }
        next();
    };
};

module.exports = { protect, authorize, requireSubscription };

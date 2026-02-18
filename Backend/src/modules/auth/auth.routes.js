/**
 * ─── Auth Routes ───────────────────────────────────────────────────────────
 *
 * Route definitions for the auth module.
 * Applies validation middleware before controller handlers.
 */

const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validate = require('../../shared/middleware/validate');
const { registerSchema, loginSchema, onboardingSchema } = require('./auth.validation');
const { protect } = require('../../shared/middleware/authMiddleware');
const { authLimiter } = require('../../shared/middleware/rateLimiter');

// Apply auth-specific rate limiter to all auth routes
router.use(authLimiter);

// ── Public routes ───────────────────────────────────────────────────────────
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/google', authController.googleLogin);

// ── Protected routes ────────────────────────────────────────────────────────
router.get('/me', protect, authController.getMe);
router.post('/onboarding', protect, validate(onboardingSchema), authController.onboarding);

module.exports = router;

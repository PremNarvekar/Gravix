/**
 * ─── AI Routes ─────────────────────────────────────────────────────────────
 *
 * Route definitions for AI-powered features.
 * Protected + subscription-gated + AI-specific rate limiting.
 */

const express = require('express');
const router = express.Router();
const aiController = require('./ai.controller');
const validate = require('../../shared/middleware/validate');
const { generatePlanSchema } = require('./ai.validation');
const { protect, requireSubscription } = require('../../shared/middleware/authMiddleware');
const { aiLimiter } = require('../../shared/middleware/rateLimiter');

// All AI routes require authentication + pro subscription
router.use(protect);
router.use(aiLimiter);

router.post(
    '/generate-plan',
    requireSubscription('pro'),
    validate(generatePlanSchema),
    aiController.generatePlan
);

router.get(
    '/holistic-plan',
    requireSubscription('pro'),
    aiController.getHolisticPlan
);

module.exports = router;

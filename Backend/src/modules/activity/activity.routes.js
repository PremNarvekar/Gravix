const express = require('express');
const router = express.Router();
const { protect } = require('../../shared/middleware/authMiddleware');
const activityController = require('./activity.controller');

router.post('/start', protect, activityController.startActivity);
router.put('/:id/update', protect, activityController.updateActivity);
router.put('/:id/end', protect, activityController.endActivity);
router.get('/analytics', protect, activityController.getAnalytics);
router.get('/:id', protect, activityController.getActivity);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getDashboardData } = require('./dashboard.controller');
const { protect } = require('../../shared/middleware/authMiddleware');

router.get('/', protect, getDashboardData);

module.exports = router;

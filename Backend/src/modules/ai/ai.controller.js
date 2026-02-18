/**
 * ─── AI Controller ─────────────────────────────────────────────────────────
 *
 * Thin controller for AI endpoints.
 */

const aiService = require('./ai.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const Workout = require('../workout/Workout');
const Activity = require('../activity/activity.model');

/**
 * @route   POST /api/ai/generate-plan
 * @desc    Generate an AI-powered workout plan
 * @access  Private (Pro subscription required)
 */
const generatePlan = asyncHandler(async (req, res) => {
    const { goal, level, equipment } = req.body;
    const plan = await aiService.generateWorkoutPlan(goal, level, equipment);

    res.status(200).json({
        success: true,
        message: 'Workout plan generated successfully',
        data: { plan },
    });
});

/**
 * @route   GET /api/ai/holistic-plan
 * @desc    Generate a holistic 30-day plan based on gym + activity data
 * @access  Private (Pro subscription required)
 */
const getHolisticPlan = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { goal, level, weight, height } = req.user.profile || {};

    // 1. Fetch Gym Stats (Last 30 Days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const gymStatsAgg = await Workout.aggregate([
        { $match: { user: req.user._id, date: { $gte: thirtyDaysAgo } } },
        {
            $group: {
                _id: null,
                count: { $sum: 1 },
                totalVolume: { $sum: '$totalVolume' }
            }
        }
    ]);
    const gymStats = gymStatsAgg[0] || { count: 0, totalVolume: 0 };

    // 2. Fetch Activity Stats (Last 30 Days)
    const activityStatsAgg = await Activity.aggregate([
        { $match: { user: req.user._id, date: { $gte: thirtyDaysAgo } } },
        {
            $group: {
                _id: null,
                count: { $sum: 1 },
                totalDistance: { $sum: '$distance' },
                totalSteps: { $sum: '$steps' },
                totalCalories: { $sum: '$calories' }
            }
        }
    ]);
    const activityRaw = activityStatsAgg[0] || { count: 0, totalDistance: 0, totalSteps: 0, totalCalories: 0 };
    const activityStats = {
        ...activityRaw,
        avgCalories: activityRaw.count > 0 ? Math.round(activityRaw.totalCalories / activityRaw.count) : 0
    };

    // 3. Generate Plan
    const plan = await aiService.generateHolisticPlan(
        { goal, level, weight, height },
        gymStats,
        activityStats
    );

    res.status(200).json({
        success: true,
        data: { plan }
    });
});

module.exports = { generatePlan, getHolisticPlan };

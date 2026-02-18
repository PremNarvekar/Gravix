const asyncHandler = require('../../shared/utils/asyncHandler');
const Activity = require('../activity/activity.model');
const Workout = require('../workout/Workout');
const User = require('../auth/User');
const mongoose = require('mongoose');

/**
 * @route   GET /api/dashboard
 * @desc    Get aggregated dashboard data (Activity + Workouts + Gamification)
 * @access  Private
 */
const getDashboardData = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Fetch Today's Activity Stats
    const activityStats = await Activity.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(userId),
                date: { $gte: today }
            }
        },
        {
            $group: {
                _id: null,
                steps: { $sum: '$steps' },
                calories: { $sum: '$calories' },
                distance: { $sum: '$distance' },
                duration: { $sum: '$duration' }
            }
        }
    ]);

    // 2. Fetch Today's Workout Stats
    const workoutStats = await Workout.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                date: { $gte: today }
            }
        },
        {
            $group: {
                _id: null,
                count: { $sum: 1 },
                volume: { $sum: '$totalVolume' }
            }
        }
    ]);

    // 3. Get Recent Activities (limit 5)
    // We fetch mixture of workouts and activities or just activities?
    // Let's fetch both and sort by date in memory for now, or just Activities as requested by prompt "Recent activities"
    const recentActivities = await Activity.find({ user: userId })
        .sort({ date: -1 })
        .limit(5)
        .select('type distance duration calories date');

    const recentWorkouts = await Workout.find({ userId })
        .sort({ date: -1 })
        .limit(5)
        .select('exercises totalVolume date');

    // Combine and sort recent history
    const history = [
        ...recentActivities.map(a => ({ ...a.toObject(), category: 'cardio' })),
        ...recentWorkouts.map(w => ({ ...w.toObject(), category: 'workout' }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    // 4. User Gamification Stats (from User model or separate Gamification model if exists, assuming User for now based on previous files)
    // Actually, I should check if there is a Gamification model, but based on file list, I didn't see one in modules. 
    // Wait, I saw 'gamificationStore' in frontend but no gamification module in backend.
    // I'll assume XP and Level are stored on User or calculated.
    // Checking User.js... it didn't have xp/level. I might need to add them to User model or check if they exist.
    // For now, I'll return what's on the user object or defaults.

    // Let's re-read User.js content from previous steps... It did NOT have xp/level.
    // I should add xp, level, streak to User model as well.

    const user = await User.findById(userId).select('name email xp level streak');

    const todayStats = {
        steps: activityStats[0]?.steps || 0,
        calories: activityStats[0]?.calories || 0,
        distance: activityStats[0]?.distance || 0,
        activityDuration: activityStats[0]?.duration || 0,
        workoutCount: workoutStats[0]?.count || 0,
        workoutVolume: workoutStats[0]?.volume || 0,
    };

    res.status(200).json({
        success: true,
        data: {
            stats: todayStats,
            user: {
                xp: user.xp || 0,
                level: user.level || 1,
                streak: user.streak || 0
            },
            recent: history
        }
    });
});

module.exports = { getDashboardData };

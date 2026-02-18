const Activity = require('./activity.model');

// Start a new activity
exports.startActivity = async (req, res) => {
    try {
        const { type } = req.body;
        const activity = await Activity.create({
            user: req.user.id,
            type,
            status: 'active',
            startTime: new Date(),
            duration: 0,
            distance: 0,
            calories: 0,
            steps: 0,
            route: []
        });
        res.status(201).json({ success: true, activity });
    } catch (error) {
        console.error('Start Activity Error:', error);
        res.status(500).json({ success: false, message: 'Failed to start activity' });
    }
};

// Update activity (append route points)
exports.updateActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { route, duration, distance, calories, steps } = req.body;

        const activity = await Activity.findByIdAndUpdate(
            id,
            {
                $push: { route: { $each: route } },
                $set: { duration, distance, calories, steps }
            },
            { new: true }
        );

        if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });

        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Update Activity Error:', error);
        res.status(500).json({ success: false, message: 'Failed to update activity' });
    }
};

// End activity
exports.endActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const activity = await Activity.findById(id);

        if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });

        activity.status = 'completed';
        activity.endTime = new Date();

        // Final calculation for average pace
        activity.avgPace = activity.distance > 0 ? (activity.duration / 60) / activity.distance : 0;

        await activity.save();

        res.status(200).json({ success: true, activity });
    } catch (error) {
        console.error('End Activity Error:', error);
        res.status(500).json({ success: false, message: 'Failed to end activity' });
    }
};

// Get analytics (weekly, monthly, yearly)
exports.getAnalytics = async (req, res) => {
    try {
        const { period = 'week' } = req.query;
        const userId = req.user.id;

        let startDate = new Date();

        if (period === 'week') startDate.setDate(startDate.getDate() - 7);
        else if (period === 'month') startDate.setMonth(startDate.getMonth() - 1);
        else if (period === 'year') startDate.setFullYear(startDate.getFullYear() - 1);

        const stats = await Activity.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(userId),
                    date: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: null,
                    totalDistance: { $sum: '$distance' },
                    totalCalories: { $sum: '$calories' },
                    totalSteps: { $sum: '$steps' },
                    totalDuration: { $sum: '$duration' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get recent activities
        const recent = await Activity.find({ user: userId })
            .sort({ date: -1 })
            .limit(5)
            .select('-route'); // Exclude heavy route data for list view

        res.status(200).json({
            success: true,
            stats: stats[0] || {
                totalDistance: 0,
                totalCalories: 0,
                totalSteps: 0,
                totalDuration: 0,
                count: 0
            },
            recent
        });
    } catch (error) {
        console.error('Analytics Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analytics'
        });
    }
};

// Get single activity details (including route)
exports.getActivity = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({ success: false, message: 'Activity not found' });
        }

        if (activity.user.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.status(200).json({
            success: true,
            activity
        });
    } catch (error) {
        console.error('Get Activity Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch activity'
        });
    }
};

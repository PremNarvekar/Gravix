/**
 * ─── Workout Controller ────────────────────────────────────────────────────
 *
 * Thin controller layer – delegates to workout.service.js.
 */

const workoutService = require('./workout.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

/**
 * @route   POST /api/workouts
 * @desc    Create a new workout session
 * @access  Private
 */
const createWorkout = asyncHandler(async (req, res) => {
    const workout = await workoutService.createWorkout(req.user._id, req.body);

    res.status(201).json({
        success: true,
        message: 'Workout created successfully',
        data: { workout },
    });
});

/**
 * @route   GET /api/workouts
 * @desc    Get workout history (paginated)
 * @access  Private
 */
const getWorkouts = asyncHandler(async (req, res) => {
    const { page, limit, startDate, endDate } = req.query;
    const result = await workoutService.getWorkouts(req.user._id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        startDate,
        endDate,
    });

    res.status(200).json({
        success: true,
        data: result,
    });
});

/**
 * @route   GET /api/workouts/:id
 * @desc    Get a single workout
 * @access  Private
 */
const getWorkout = asyncHandler(async (req, res) => {
    const workout = await workoutService.getWorkoutById(
        req.user._id,
        req.params.id
    );

    res.status(200).json({
        success: true,
        data: { workout },
    });
});

/**
 * @route   PUT /api/workouts/:id
 * @desc    Update a workout
 * @access  Private
 */
const updateWorkout = asyncHandler(async (req, res) => {
    const workout = await workoutService.updateWorkout(
        req.user._id,
        req.params.id,
        req.body
    );

    res.status(200).json({
        success: true,
        message: 'Workout updated successfully',
        data: { workout },
    });
});

/**
 * @route   DELETE /api/workouts/:id
 * @desc    Delete a workout
 * @access  Private
 */
const deleteWorkout = asyncHandler(async (req, res) => {
    await workoutService.deleteWorkout(req.user._id, req.params.id);

    res.status(200).json({
        success: true,
        message: 'Workout deleted successfully',
        data: null,
    });
});

module.exports = {
    createWorkout,
    getWorkouts,
    getWorkout,
    updateWorkout,
    deleteWorkout,
};

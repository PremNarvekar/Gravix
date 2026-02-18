/**
 * ─── Workout Service ───────────────────────────────────────────────────────
 *
 * Business logic for workout CRUD operations.
 * Decoupled from Express request/response for testability.
 *
 * SCALING NOTES:
 * • 10k users  → Direct Mongoose queries, in-process volume calculation.
 * • 100k users → Add Redis caching for recent workouts, background jobs
 *                for analytics aggregation.
 * • 1M users   → Extract into dedicated workout microservice, use message
 *                queues for cross-service communication, CQRS for read-heavy
 *                workout history queries.
 */

const Workout = require('./Workout');
const { calculateTotalVolume } = require('./volume.util');
const { AppError } = require('../../shared/middleware/errorHandler');

/**
 * Create a new workout session.
 */
const createWorkout = async (userId, workoutData) => {
    const totalVolume = calculateTotalVolume(workoutData.exercises);

    const workout = await Workout.create({
        userId,
        date: workoutData.date || Date.now(),
        exercises: workoutData.exercises,
        totalVolume,
        notes: workoutData.notes,
    });

    return workout;
};

/**
 * Get paginated workout history for a user.
 * @param {string}  userId
 * @param {object}  options  – { page, limit, startDate, endDate }
 */
const getWorkouts = async (userId, options = {}) => {
    const { page = 1, limit = 10, startDate, endDate } = options;
    const skip = (page - 1) * limit;

    const query = { userId };

    // Optional date range filter
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }

    const [workouts, total] = await Promise.all([
        Workout.find(query).sort({ date: -1 }).skip(skip).limit(limit),
        Workout.countDocuments(query),
    ]);

    return {
        workouts,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
        },
    };
};

/**
 * Get a single workout by ID (scoped to user).
 */
const getWorkoutById = async (userId, workoutId) => {
    const workout = await Workout.findOne({ _id: workoutId, userId });

    if (!workout) {
        throw new AppError('Workout not found', 404);
    }

    return workout;
};

/**
 * Update a workout (recalculates volume).
 */
const updateWorkout = async (userId, workoutId, updateData) => {
    const workout = await Workout.findOne({ _id: workoutId, userId });

    if (!workout) {
        throw new AppError('Workout not found', 404);
    }

    if (updateData.exercises) {
        workout.exercises = updateData.exercises;
        workout.totalVolume = calculateTotalVolume(updateData.exercises);
    }

    if (updateData.date) workout.date = updateData.date;
    if (updateData.notes !== undefined) workout.notes = updateData.notes;

    await workout.save();
    return workout;
};

/**
 * Delete a workout.
 */
const deleteWorkout = async (userId, workoutId) => {
    const workout = await Workout.findOneAndDelete({ _id: workoutId, userId });

    if (!workout) {
        throw new AppError('Workout not found', 404);
    }

    return workout;
};

module.exports = {
    createWorkout,
    getWorkouts,
    getWorkoutById,
    updateWorkout,
    deleteWorkout,
};

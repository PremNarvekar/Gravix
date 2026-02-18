/**
 * ─── Workout Model ─────────────────────────────────────────────────────────
 *
 * Mongoose schema for workout sessions.
 *
 * SCALING NOTES:
 * • 10k users  → Compound index on userId + date handles queries efficiently.
 * • 100k users → Add pagination, consider archiving old workouts to cold storage.
 * • 1M users   → Shard by userId, use aggregation pipelines for analytics,
 *                separate read model (CQRS) for workout history.
 *
 * INDEXING:
 * • userId + date: compound index for user workout history queries
 * • userId: standalone index for user-specific lookups
 */

const mongoose = require('mongoose');

const SetSchema = new mongoose.Schema(
    {
        reps: {
            type: Number,
            required: [true, 'Reps are required'],
            min: [1, 'Reps must be at least 1'],
        },
        weight: {
            type: Number,
            required: [true, 'Weight is required'],
            min: [0, 'Weight cannot be negative'],
        },
    },
    { _id: false }
);

const ExerciseSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Exercise name is required'],
            trim: true,
            maxlength: [100, 'Exercise name cannot exceed 100 characters'],
        },
        sets: {
            type: [SetSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: 'At least one set is required per exercise',
            },
        },
    },
    { _id: false }
);

const WorkoutSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required'],
            index: true,
        },
        date: {
            type: Date,
            default: Date.now,
        },
        exercises: {
            type: [ExerciseSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: 'At least one exercise is required',
            },
        },
        totalVolume: {
            type: Number,
            default: 0,
        },
        notes: {
            type: String,
            maxlength: [500, 'Notes cannot exceed 500 characters'],
        },
    },
    {
        timestamps: true,
    }
);

// ── Compound index for efficient history queries ────────────────────────────
WorkoutSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Workout', WorkoutSchema);

/**
 * ─── User Model ────────────────────────────────────────────────────────────
 *
 * Mongoose schema for the User entity.
 *
 * SCALING NOTES:
 * • 10k users  → Single index on email is sufficient.
 * • 100k users → Add compound indexes based on query patterns.
 * • 1M users   → Consider read replicas, caching frequently-accessed users
 *                in Redis, and horizontal sharding by region.
 *
 * INDEXING:
 * • email: unique index (enforced by schema)
 * • role:  useful if admin queries are common
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email',
            ],
        },
        password: {
            type: String,
            // Password is required only if NOT using Google Auth
            required: function () { return !this.isGoogleAuth; },
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // never return password by default
        },
        isGoogleAuth: { type: Boolean, default: false },
        avatar: { type: String },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        subscription: {
            type: String,
            enum: ['free', 'pro'],
            default: 'free',
        },
        // ── Onboarding Data ─────────────────────────────────────────────────
        age: { type: Number },
        gender: { type: String, enum: ['male', 'female', 'other'] },
        height: { type: Number }, // in cm
        weight: { type: Number }, // in kg
        goal: {
            type: String,
            enum: ['lose_weight', 'build_muscle', 'endurance', 'stay_fit'],
        },
        activityLevel: {
            type: String,
            enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
        },
        weeklyAvailability: { type: Number, min: 1, max: 7 },
        onboardingCompleted: { type: Boolean, default: false },

        // ── Gamification ────────────────────────────────────────────────────
        xp: { type: Number, default: 0 },
        level: { type: Number, default: 1 },
        streak: { type: Number, default: 0 },
        lastLogin: { type: Date },
    },
    {
        timestamps: true, // auto createdAt & updatedAt
    }
);

// ── Indexes ─────────────────────────────────────────────────────────────────
UserSchema.index({ role: 1 });

// ── Pre-save: Hash password ─────────────────────────────────────────────────
// Mongoose 8+ async pre-hooks no longer pass `next` – just use async/await.
UserSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

// ── Instance method: Compare password ───────────────────────────────────────
UserSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

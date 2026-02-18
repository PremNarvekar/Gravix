const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['run', 'walk', 'cycling'],
        required: true
    },
    duration: {
        type: Number, // in seconds
        required: true
    },
    distance: {
        type: Number, // in kilometers
        required: true
    },
    calories: {
        type: Number,
        required: true
    },
    steps: {
        type: Number,
        default: 0
    },
    avgPace: {
        type: Number, // min/km
        default: 0
    },
    route: [{
        lat: Number,
        lng: Number,
        timestamp: Number
    }],
    status: {
        type: String,
        enum: ['active', 'completed', 'paused'],
        default: 'active'
    },
    startTime: Date,
    endTime: Date,
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for analytics queries
activitySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Activity', activitySchema);

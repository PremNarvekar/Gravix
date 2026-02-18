/**
 * ─── Workout Routes ────────────────────────────────────────────────────────
 *
 * Route definitions for the workout module. All routes are protected.
 */

const express = require('express');
const router = express.Router();
const workoutController = require('./workout.controller');
const validate = require('../../shared/middleware/validate');
const {
    createWorkoutSchema,
    updateWorkoutSchema,
} = require('./workout.validation');
const { protect } = require('../../shared/middleware/authMiddleware');

// All workout routes require authentication
router.use(protect);

router
    .route('/')
    .post(validate(createWorkoutSchema), workoutController.createWorkout)
    .get(workoutController.getWorkouts);

router
    .route('/:id')
    .get(workoutController.getWorkout)
    .put(validate(updateWorkoutSchema), workoutController.updateWorkout)
    .delete(workoutController.deleteWorkout);

module.exports = router;

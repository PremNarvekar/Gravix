/**
 * ─── Workout Validation Schemas ────────────────────────────────────────────
 *
 * Joi schemas for workout-related request payloads.
 */

const Joi = require('joi');

const setSchema = Joi.object({
    reps: Joi.number().integer().min(1).required().messages({
        'number.min': 'Reps must be at least 1',
        'any.required': 'Reps are required',
    }),
    weight: Joi.number().min(0).required().messages({
        'number.min': 'Weight cannot be negative',
        'any.required': 'Weight is required',
    }),
});

const exerciseSchema = Joi.object({
    name: Joi.string().trim().max(100).required().messages({
        'string.max': 'Exercise name cannot exceed 100 characters',
        'any.required': 'Exercise name is required',
    }),
    sets: Joi.array().items(setSchema).min(1).required().messages({
        'array.min': 'At least one set is required per exercise',
        'any.required': 'Sets are required',
    }),
});

const createWorkoutSchema = Joi.object({
    date: Joi.date().iso().optional(),
    exercises: Joi.array().items(exerciseSchema).min(1).required().messages({
        'array.min': 'At least one exercise is required',
        'any.required': 'Exercises are required',
    }),
    notes: Joi.string().max(500).optional().allow(''),
});

const updateWorkoutSchema = Joi.object({
    date: Joi.date().iso().optional(),
    exercises: Joi.array().items(exerciseSchema).min(1).optional(),
    notes: Joi.string().max(500).optional().allow(''),
}).min(1); // at least one field must be provided

module.exports = { createWorkoutSchema, updateWorkoutSchema };

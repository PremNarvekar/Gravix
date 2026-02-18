const Joi = require('joi');

const registerSchema = Joi.object({
    name: Joi.string().required().max(100),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(128).required().messages({
        'string.min': 'Password must be at least 6 characters',
        'string.max': 'Password cannot exceed 128 characters',
        'any.required': 'Password is required',
    }),
});

const loginSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
        'string.email': 'Please provide a valid email',
        'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
        'any.required': 'Password is required',
    }),
});

const onboardingSchema = Joi.object({
    age: Joi.number().min(10).max(100).required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    height: Joi.number().min(50).max(300).required(), // cm
    weight: Joi.number().min(20).max(500).required(), // kg
    goal: Joi.string().valid('lose_weight', 'build_muscle', 'endurance', 'stay_fit').required(),
    activityLevel: Joi.string().valid('sedentary', 'light', 'moderate', 'active', 'very_active').required(),
    weeklyAvailability: Joi.number().min(1).max(7).required(),
});

module.exports = { registerSchema, loginSchema, onboardingSchema };

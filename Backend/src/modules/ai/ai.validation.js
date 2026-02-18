/**
 * ─── AI Validation Schemas ─────────────────────────────────────────────────
 *
 * Joi schemas for AI-related endpoints.
 *
 * Note: We accept a broader set of goals/levels/equipment to accommodate
 * natural language inputs. Values are normalized before reaching the AI prompt.
 */

const Joi = require('joi');

const generatePlanSchema = Joi.object({
    goal: Joi.string()
        .trim()
        .valid(
            'build muscle', 'muscle gain', 'lose weight', 'weight loss', 'fat loss',
            'increase endurance', 'endurance', 'general fitness', 'flexibility',
            'strength', 'toning', 'athletic performance'
        )
        .required()
        .messages({
            'any.only':
                'Goal must be one of: build muscle, muscle gain, lose weight, weight loss, fat loss, increase endurance, general fitness, flexibility, strength, toning, athletic performance',
            'any.required': 'Goal is required',
        }),
    level: Joi.string()
        .trim()
        .valid('beginner', 'intermediate', 'advanced')
        .required()
        .messages({
            'any.only': 'Level must be one of: beginner, intermediate, advanced',
            'any.required': 'Fitness level is required',
        }),
    equipment: Joi.string()
        .trim()
        .valid(
            'full gym', 'gym', 'dumbbells only', 'dumbbells',
            'bodyweight', 'resistance bands', 'home gym',
            'kettlebells', 'barbell only', 'minimal'
        )
        .required()
        .messages({
            'any.only':
                'Equipment must be one of: full gym, gym, dumbbells only, dumbbells, bodyweight, resistance bands, home gym, kettlebells, barbell only, minimal',
            'any.required': 'Available equipment is required',
        }),
});

module.exports = { generatePlanSchema };

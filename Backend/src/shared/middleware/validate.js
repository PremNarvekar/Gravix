/**
 * ─── Joi Validation Middleware ──────────────────────────────────────────────
 *
 * Factory function that returns Express middleware to validate request
 * body / params / query against a Joi schema.
 */

const { AppError } = require('./errorHandler');

/**
 * @param {import('joi').ObjectSchema} schema  - Joi schema object
 * @param {'body'|'params'|'query'} source     - Request property to validate
 */
const validate = (schema, source = 'body') => {
    return (req, _res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,    // return all errors, not just the first
            stripUnknown: true,   // remove unknown fields
        });

        if (error) {
            const message = error.details.map((d) => d.message).join('; ');
            return next(new AppError(message, 400));
        }

        req[source] = value; // replace with validated & sanitized data
        next();
    };
};

module.exports = validate;

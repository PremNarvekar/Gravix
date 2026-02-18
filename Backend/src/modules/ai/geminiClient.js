/**
 * ─── Gemini Client ─────────────────────────────────────────────────────────
 *
 * Initializes the Google Generative AI client with Gemini 1.5 Pro.
 * Isolated so AI logic is decoupled from business logic.
 *
 * DEBUG LOGGING:
 *   [AI] tags are used for all Gemini-related logs.
 *
 * SCALING NOTES:
 * • 10k users  → Single client instance, in-process.
 * • 100k users → Add request queuing, token-based rate limiting, response
 *                caching for identical prompts.
 * • 1M users   → Dedicated AI microservice with its own scaling policy,
 *                circuit breaker pattern, fallback to cached responses.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const env = require('../../shared/config/env');
const logger = require('../../shared/utils/logger');

let genAI = null;
let model = null;

// ── Error Classification ────────────────────────────────────────────────────
const AI_ERRORS = {
    INVALID_API_KEY: 'INVALID_API_KEY',
    RATE_LIMIT: 'RATE_LIMIT',
    MODEL_NOT_FOUND: 'MODEL_NOT_FOUND',
    QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
    NETWORK_ERROR: 'NETWORK_ERROR',
    NOT_CONFIGURED: 'NOT_CONFIGURED',
    UNKNOWN: 'UNKNOWN',
};

/**
 * Classify a Gemini API error into a known category.
 */
const classifyError = (error) => {
    const msg = (error.message || '').toLowerCase();
    const status = error.status || error.statusCode;

    if (msg.includes('api key') || msg.includes('api_key_invalid') || status === 401) {
        return AI_ERRORS.INVALID_API_KEY;
    }
    if (msg.includes('rate limit') || msg.includes('resource exhausted') || status === 429) {
        return AI_ERRORS.RATE_LIMIT;
    }
    if (msg.includes('model') && (msg.includes('not found') || msg.includes('does not exist'))) {
        return AI_ERRORS.MODEL_NOT_FOUND;
    }
    if (msg.includes('quota') || msg.includes('billing')) {
        return AI_ERRORS.QUOTA_EXCEEDED;
    }
    if (msg.includes('fetch') || msg.includes('econnrefused') || msg.includes('network')) {
        return AI_ERRORS.NETWORK_ERROR;
    }
    if (msg.includes('not configured')) {
        return AI_ERRORS.NOT_CONFIGURED;
    }
    return AI_ERRORS.UNKNOWN;
};

/**
 * Validate that GEMINI_API_KEY is present and looks valid.
 */
const validateApiKey = () => {
    if (!env.GEMINI_API_KEY) {
        logger.error('[CONFIG ERROR] GEMINI_API_KEY not found in environment variables.');
        logger.error('[CONFIG ERROR] Set GEMINI_API_KEY in your .env file to enable AI features.');
        return false;
    }
    if (env.GEMINI_API_KEY.length < 10) {
        logger.error('[CONFIG ERROR] GEMINI_API_KEY appears to be invalid (too short).');
        return false;
    }
    const maskedKey = env.GEMINI_API_KEY.substring(0, 8) + '...' + env.GEMINI_API_KEY.slice(-4);
    logger.info(`[AI] GEMINI_API_KEY loaded: ${maskedKey}`);
    return true;
};

/**
 * Initialize the Gemini client (lazy singleton).
 */
const getModel = () => {
    if (model) {
        logger.debug('[AI] Reusing existing Gemini model instance.');
        return model;
    }

    logger.info('[AI] Initializing Gemini client...');

    if (!validateApiKey()) {
        logger.warn('[AI] ⚠️  AI features are disabled – no valid API key.');
        return null;
    }

    try {
        genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        logger.info('[AI] ✅ Gemini client initialized successfully (model: gemini-2.0-flash)');
        return model;
    } catch (error) {
        logger.error(`[AI ERROR] Failed to initialize Gemini client: ${error.message}`);
        return null;
    }
};

/**
 * Generate content from a prompt string with full debug logging.
 * @param {string} prompt
 * @returns {Promise<string>} Generated text
 */
const generateContent = async (prompt) => {
    logger.info('[AI] Gemini request started');

    const geminiModel = getModel();
    if (!geminiModel) {
        const err = new Error('AI service unavailable – GEMINI_API_KEY not configured.');
        err.aiErrorType = AI_ERRORS.NOT_CONFIGURED;
        throw err;
    }

    // Log prompt payload (truncated for safety)
    const truncatedPrompt = prompt.length > 200
        ? prompt.substring(0, 200) + `... [${prompt.length} chars total]`
        : prompt;
    logger.debug(`[AI] Prompt payload: ${truncatedPrompt}`);

    const startTime = Date.now();

    try {
        const result = await geminiModel.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        const elapsed = Date.now() - startTime;

        logger.info(`[AI] Gemini response received (${elapsed}ms, ${text.length} chars)`);
        logger.debug(`[AI] Response preview: ${text.substring(0, 150)}...`);

        return text;
    } catch (error) {
        const elapsed = Date.now() - startTime;
        const errorType = classifyError(error);

        logger.error(`[AI ERROR] Gemini call failed after ${elapsed}ms`);
        logger.error(`[AI ERROR] Type: ${errorType}`);
        logger.error(`[AI ERROR] Message: ${error.message}`);
        logger.error(`[AI ERROR] Full details:`, {
            name: error.name,
            status: error.status || error.statusCode,
            stack: error.stack?.split('\n').slice(0, 5).join('\n'),
        });

        // Attach classification to the error for upstream handling
        error.aiErrorType = errorType;
        throw error;
    }
};

module.exports = { getModel, generateContent, classifyError, AI_ERRORS, validateApiKey };

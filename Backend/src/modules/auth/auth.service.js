/**
 * ─── Auth Service ──────────────────────────────────────────────────────────
 *
 * Business logic for authentication: register, login, token generation.
 * Decoupled from Express request/response objects for testability.
 *
 * SCALING NOTES:
 * • 10k users  → Service layer in monolith is fine.
 * • 100k users → Extract into standalone auth microservice with its own DB.
 * • 1M users   → Dedicated identity provider (self-hosted or Auth0/Firebase),
 *                token rotation, refresh tokens.
 */

const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('./User');
const env = require('../../shared/config/env');
const { AppError } = require('../../shared/middleware/errorHandler');

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);


/**
 * Generate a signed JWT for a given user ID.
 */
const generateToken = (id) => {
    return jwt.sign({ id }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN,
    });
};

/**
 * Register a new user.
 * @param {{ name: string, email: string, password: string }} userData
 * @returns {{ user: object, token: string }}
 */
const register = async (userData) => {
    // Check for existing user
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
        throw new AppError('Email already registered', 400);
    }

    const user = await User.create({
        name: userData.name,
        email: userData.email,
        password: userData.password,
    });

    const token = generateToken(user._id);

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    return { user: userObj, token };
};

/**
 * Login an existing user.
 * @param {string} email
 * @param {string} password
 * @returns {{ user: object, token: string }}
 */
const login = async (email, password) => {
    // Find user and explicitly include password for comparison
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken(user._id);

    const userObj = user.toObject();
    delete userObj.password;

    return { user: userObj, token };
};

/**
 * Get user profile by ID.
 */
const getProfile = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new AppError('User not found', 404);
    }
    return user;
};

/**
 * Verify Google Token and Login/Register User
 */
const googleLogin = async (token) => {
    try {
        // Option 1: If using ID Token (Credential)
        // const ticket = await client.verifyIdToken({
        //     idToken: token,
        //     audience: env.GOOGLE_CLIENT_ID,
        // });
        // const { name, email, picture } = ticket.getPayload();

        // Option 2: If using Access Token (from custom button hook)
        const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`);
        if (!response.ok) throw new Error('Failed to fetch user info');
        const { name, email, picture } = await response.json();

        let user = await User.findOne({ email });

        if (!user) {
            // Create new user
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            user = await User.create({
                name,
                email,
                password: randomPassword,
                isGoogleAuth: true,
                avatar: picture
            });
        }

        const jwtToken = generateToken(user._id);
        const userObj = user.toObject();
        delete userObj.password;

        return { user: userObj, token: jwtToken };
    } catch (error) {
        console.error('Google Auth Error:', error);
        throw new AppError('Invalid Google Token', 401);
    }
};

module.exports = { register, login, getProfile, generateToken, googleLogin };

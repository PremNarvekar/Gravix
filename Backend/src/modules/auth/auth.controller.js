/**
 * ─── Auth Controller ───────────────────────────────────────────────────────
 *
 * Thin controller layer – delegates business logic to auth.service.js.
 */

const authService = require('./auth.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
    const { user, token } = await authService.register(req.body);

    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: { user, token },
    });
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user & return JWT
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);

    res.status(200).json({
        success: true,
        message: 'Login successful',
        data: { user, token },
    });
});

/**
 * @route   POST /api/auth/google
 * @desc    Login with Google
 * @access  Public
 */
const googleLogin = asyncHandler(async (req, res) => {
    const { token } = req.body;
    const result = await authService.googleLogin(token);

    res.status(200).json({
        success: true,
        message: 'Google login successful',
        data: result,
    });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user._id);

    res.status(200).json({
        success: true,
        data: { user },
    });
});

/**
 * @route   PUT /api/auth/onboarding
 * @desc    Update user profile with onboarding data
 * @access  Private
 */
const onboarding = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(
        req.user.id,
        {
            ...req.body,
            onboardingCompleted: true,
        },
        { new: true, runValidators: true }
    );

    res.status(200).json({
        success: true,
        message: 'Onboarding completed successfully',
        user,
    });
});

module.exports = { register, login, getMe, onboarding, googleLogin };

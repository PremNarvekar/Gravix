// ─── Routes ────────────────────────────────────────────────────────────────
export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    DASHBOARD: '/dashboard',
    WORKOUT_START: '/workout/start',
    WORKOUT_SUMMARY: '/workout/summary',
    PROFILE: '/profile',
} as const;

// ─── API Paths ─────────────────────────────────────────────────────────────
export const API = {
    AUTH: {
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        ME: '/auth/me',
    },
    WORKOUTS: '/workouts',
    AI: {
        GENERATE_PLAN: '/ai/generate-plan',
    },
} as const;

// ─── Gamification ──────────────────────────────────────────────────────────
export const XP_PER_WORKOUT = 50;
export const XP_PER_SET = 5;
export const XP_PER_STREAK_DAY = 10;

export const LEVELS = [
    { level: 1, name: 'Novice', xpRequired: 0 },
    { level: 2, name: 'Beginner', xpRequired: 100 },
    { level: 3, name: 'Regular', xpRequired: 300 },
    { level: 4, name: 'Dedicated', xpRequired: 600 },
    { level: 5, name: 'Athlete', xpRequired: 1000 },
    { level: 6, name: 'Warrior', xpRequired: 1500 },
    { level: 7, name: 'Champion', xpRequired: 2200 },
    { level: 8, name: 'Elite', xpRequired: 3000 },
    { level: 9, name: 'Legend', xpRequired: 4000 },
    { level: 10, name: 'Titan', xpRequired: 5500 },
] as const;

// ─── Protected Routes ──────────────────────────────────────────────────────
export const PROTECTED_ROUTES = ['/dashboard', '/workout', '/profile'];
export const AUTH_ROUTES = ['/login', '/register'];

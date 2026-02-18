/**
 * ─── Express Application ───────────────────────────────────────────────────
 *
 * Configures Express with security middleware, routes, and error handling.
 * This file exports the configured app (no server.listen here).
 *
 * SCALING NOTES:
 * • 10k users  → Single Express instance handles this comfortably.
 * • 100k users → Run multiple instances behind a load balancer (PM2 cluster
 *                or Nginx). Add request logging + APM.
 * • 1M users   → API Gateway (Kong / AWS API Gateway) routes to individual
 *                microservices. Each module becomes its own Express app.
 *
 * DOCKERIZATION:
 * This app is Docker-ready. Just add:
 *   FROM node:20-alpine
 *   WORKDIR /app
 *   COPY package*.json ./
 *   RUN npm ci --only=production
 *   COPY . .
 *   EXPOSE 5000
 *   CMD ["node", "src/server.js"]
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./shared/config/env');
const { generalLimiter } = require('./shared/middleware/rateLimiter');
const { errorHandler } = require('./shared/middleware/errorHandler');
const logger = require('./shared/utils/logger');

// ── Import Module Routes ────────────────────────────────────────────────────
const authRoutes = require('./modules/auth/auth.routes');
const workoutRoutes = require('./modules/workout/workout.routes');
const aiRoutes = require('./modules/ai/ai.routes');

const app = express();

// ── Security Middleware ─────────────────────────────────────────────────────
app.use(helmet());
app.use(
    cors({
        origin: env.CORS_ORIGIN,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// ── General Rate Limiter ────────────────────────────────────────────────────
app.use(generalLimiter);

// ── Body Parsing ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // limit payload size for security
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Request Logger (development) ────────────────────────────────────────────
if (env.NODE_ENV === 'development') {
    app.use((req, _res, next) => {
        logger.debug(`${req.method} ${req.originalUrl}`);
        next();
    });
}

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Gravix Fitness API is running',
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
    });
});

// ── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/ai', aiRoutes);

// ── 404 Handler ─────────────────────────────────────────────────────────────
// Express 5 requires named catch-all param syntax '{*path}' instead of '*'
app.use((req, _res, next) => {
    const { AppError } = require('./shared/middleware/errorHandler');
    next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// ── Centralized Error Handler ───────────────────────────────────────
app.use(errorHandler);

module.exports = app;

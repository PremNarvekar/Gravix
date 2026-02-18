/**
 * ─── Environment Configuration ─────────────────────────────────────────────
 *
 * Centralized env var loader with validation.
 *
 * SCALING NOTES:
 * • 10k users  → Single .env is fine.
 * • 100k users → Use cloud-managed secrets (AWS SSM, GCP Secret Manager).
 * • 1M users   → Per-service config via Kubernetes ConfigMaps / Secrets.
 */

const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '30d',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

// ── Validate required vars ──────────────────────────────────────────────────
const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !env[key]);

if (missing.length > 0) {
  console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

module.exports = env;

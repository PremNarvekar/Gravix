/**
 * ─── AI Endpoint Test ──────────────────────────────────────────────────────
 *
 * Tests the full AI endpoint pipeline through HTTP:
 *   1. Registers/logs in a pro user
 *   2. Calls POST /api/ai/generate-plan with JWT
 *   3. Validates the response
 *   4. Tests rate limiting
 *   5. Tests error handling (missing token, bad payload, etc.)
 *
 * Prerequisites:
 *   - Server running: npm run dev (or node src/server.js)
 *   - MongoDB connected
 *
 * Run: node src/testAiEndpoint.js
 */

const http = require('http');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const BASE_URL = 'http://localhost';
const PORT = process.env.PORT || 5000;

// ── HTTP Helper ─────────────────────────────────────────────────────────────
function request(method, urlPath, body, token) {
    return new Promise((resolve, reject) => {
        const data = body ? JSON.stringify(body) : '';
        const headers = { 'Content-Type': 'application/json' };
        if (body) headers['Content-Length'] = Buffer.byteLength(data);
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const req = http.request(
            { hostname: 'localhost', port: PORT, path: urlPath, method, headers },
            (res) => {
                let responseBody = '';
                res.on('data', (chunk) => (responseBody += chunk));
                res.on('end', () => {
                    let parsed;
                    try {
                        parsed = JSON.parse(responseBody);
                    } catch {
                        parsed = { rawBody: responseBody };
                    }
                    resolve({ status: res.statusCode, body: parsed, headers: res.headers });
                });
            }
        );

        req.on('error', reject);
        if (body) req.write(data);
        req.end();
    });
}

// ── Test runner ─────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

function logTest(name, success, details) {
    const icon = success ? '✅' : '❌';
    console.log(`  ${icon} ${name}`);
    if (details) console.log(`     ${details}`);
    if (success) passed++;
    else failed++;
    results.push({ name, success, details });
}

async function runTests() {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  GRAVIX – AI Endpoint Test Suite');
    console.log(`  Target: ${BASE_URL}:${PORT}`);
    console.log('═══════════════════════════════════════════════════════\n');

    // ── Check server is up ────────────────────────────────────────────────
    console.log('📋 Pre-check: Server health...');
    try {
        const health = await request('GET', '/api/health');
        if (health.status !== 200) throw new Error(`Health check returned ${health.status}`);
        console.log('   ✅ Server is running\n');
    } catch (error) {
        console.error('   ❌ Server is not running!');
        console.error(`   → Start the server first: npm run dev`);
        console.error(`   → Error: ${error.message}\n`);
        process.exit(1);
    }

    // ── Step 1: Register a pro user for testing ───────────────────────────
    console.log('📋 Step 1: Creating test user with "pro" subscription...');

    const testEmail = `aitest_${Date.now()}@test.com`;
    const registerRes = await request('POST', '/api/auth/register', {
        name: 'AI Test User',
        email: testEmail,
        password: 'testpass123',
    });

    let token;
    if (registerRes.status === 201) {
        token = registerRes.body.data.token;
        console.log(`   ✅ Registered: ${testEmail}`);
        console.log(`   📝 Token: ${token.substring(0, 25)}...\n`);
    } else {
        console.error(`   ❌ Registration failed: ${registerRes.body.message}`);
        process.exit(1);
    }

    // Upgrade user to "pro" by direct DB update
    console.log('   🔄 Upgrading user to "pro" subscription...');
    try {
        // We need mongoose for this – lazy require
        const mongoose = require('mongoose');
        const env = require('./shared/config/env');
        await mongoose.connect(env.MONGO_URI);
        const User = require('./modules/auth/User');
        await User.updateOne({ email: testEmail }, { subscription: 'pro' });
        console.log('   ✅ User upgraded to "pro"\n');
        await mongoose.connection.close();
    } catch (dbError) {
        console.error(`   ❌ DB upgrade failed: ${dbError.message}`);
        console.error('   → Tests requiring pro subscription will fail\n');
    }

    // Re-login to get a fresh token (subscription is read from DB on /me)
    const loginRes = await request('POST', '/api/auth/login', {
        email: testEmail,
        password: 'testpass123',
    });
    if (loginRes.status === 200) {
        token = loginRes.body.data.token;
    }

    // ──────────────────────────────────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════');
    console.log('  Running Tests');
    console.log('═══════════════════════════════════════════════════════\n');

    // ── Test 1: No auth token ─────────────────────────────────────────────
    console.log('🧪 Test 1: Request without JWT token');
    const noAuth = await request('POST', '/api/ai/generate-plan', {
        goal: 'build muscle',
        level: 'beginner',
        equipment: 'full gym',
    });
    logTest(
        'Rejects unauthenticated requests',
        noAuth.status === 401,
        `Status: ${noAuth.status}, Message: ${noAuth.body.message}`
    );

    // ── Test 2: Invalid payload ───────────────────────────────────────────
    console.log('\n🧪 Test 2: Request with invalid payload');
    const badPayload = await request(
        'POST',
        '/api/ai/generate-plan',
        { goal: 'invalid goal', level: 'noob', equipment: 'rocks' },
        token
    );
    logTest(
        'Rejects invalid payload (Joi validation)',
        badPayload.status === 400,
        `Status: ${badPayload.status}, Message: ${badPayload.body.message}`
    );

    // ── Test 3: Valid AI request ──────────────────────────────────────────
    console.log('\n🧪 Test 3: Valid AI workout plan generation');
    const startTime = Date.now();
    const validReq = await request(
        'POST',
        '/api/ai/generate-plan',
        { goal: 'build muscle', level: 'beginner', equipment: 'full gym' },
        token
    );
    const elapsed = Date.now() - startTime;

    logTest(
        'Returns 200 on valid request',
        validReq.status === 200,
        `Status: ${validReq.status}, Time: ${elapsed}ms`
    );

    if (validReq.status === 200 && validReq.body.data?.plan) {
        const plan = validReq.body.data.plan;

        logTest(
            'Response contains plan data',
            !!plan,
            `Plan name: ${plan.planName || 'N/A'}`
        );

        logTest(
            'Plan has days or weeks array',
            !!(plan.days || plan.weeks),
            `Days: ${plan.days?.length || 0}, Weeks: ${plan.weeks?.length || 0}`
        );

        const hasExercises =
            plan.days?.some((d) => d.exercises?.length > 0) ||
            plan.weeks?.some((w) => w.days?.some((d) => d.exercises?.length > 0));
        logTest(
            'Plan includes exercises',
            hasExercises,
            'At least one day has exercises'
        );

        logTest(
            'No parse warnings',
            !plan._parseWarning,
            plan._parseWarning || 'Clean JSON response'
        );

        console.log('\n───────────────────────────────────────────────────────');
        console.log('📊 FULL RESPONSE BODY:');
        console.log('───────────────────────────────────────────────────────');
        console.log(JSON.stringify(validReq.body, null, 2).substring(0, 2000));
        if (JSON.stringify(validReq.body).length > 2000) console.log('... [truncated]');
        console.log('───────────────────────────────────────────────────────');
    } else {
        logTest('Response contains plan data', false, `Body: ${JSON.stringify(validReq.body).substring(0, 200)}`);
    }

    // ── Test 4: Rate limiting ─────────────────────────────────────────────
    console.log('\n🧪 Test 4: Rate limiting (checking headers)');
    const rateLimitHeaders = validReq.headers;
    const hasRateLimit =
        rateLimitHeaders['ratelimit-limit'] || rateLimitHeaders['x-ratelimit-limit'];
    logTest(
        'Rate limit headers present',
        !!hasRateLimit,
        `Limit: ${rateLimitHeaders['ratelimit-limit'] || rateLimitHeaders['x-ratelimit-limit'] || 'N/A'}, Remaining: ${rateLimitHeaders['ratelimit-remaining'] || rateLimitHeaders['x-ratelimit-remaining'] || 'N/A'}`
    );

    // ── Test 5: Error response structure ──────────────────────────────────
    console.log('\n🧪 Test 5: Error response structure');
    logTest(
        'Error responses have "success" field',
        noAuth.body.success === false,
        `success: ${noAuth.body.success}`
    );
    logTest(
        'Error responses have "message" field',
        typeof noAuth.body.message === 'string',
        `message type: ${typeof noAuth.body.message}`
    );

    // ── Final Summary ─────────────────────────────────────────────────────
    console.log('\n═══════════════════════════════════════════════════════');
    console.log(`  TEST RESULTS: ${passed} passed / ${failed} failed / ${passed + failed} total`);
    console.log('═══════════════════════════════════════════════════════');

    if (failed === 0) {
        console.log('  🎉 ALL TESTS PASSED!');
    } else {
        console.log('  ⚠️  Some tests failed. Review the output above.');
    }

    console.log('\n📋 Performance:');
    console.log(`   AI response time: ${elapsed}ms`);
    if (elapsed > 10000) {
        console.log('   ⚠️  Response is slow (>10s). Consider timeout / caching.');
    } else if (elapsed > 5000) {
        console.log('   ⚠️  Response is moderate (5-10s). Normal for Gemini.');
    } else {
        console.log('   ✅ Response time is good (<5s).');
    }

    console.log('\n📋 Production Hardening Suggestions:');
    console.log('   1. Add response caching (Redis) for identical prompts');
    console.log('   2. Implement request timeout (30s max)');
    console.log('   3. Add circuit breaker for Gemini API failures');
    console.log('   4. Monitor API usage and costs');
    console.log('   5. Set up structured logging (Winston/Pino) for production');
    console.log('   6. Add health check for Gemini connectivity');
    console.log('   7. Consider streaming responses for large plans');
    console.log('   8. Add retry logic with exponential backoff\n');

    process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((error) => {
    console.error('\n💥 Unhandled test error:', error);
    process.exit(1);
});

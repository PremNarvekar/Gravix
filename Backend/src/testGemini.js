/**
 * ─── Direct Gemini Test ────────────────────────────────────────────────────
 *
 * Standalone test script to verify Gemini API connectivity and response.
 * Run: node src/testGemini.js
 *
 * This script bypasses Express and tests the Gemini client directly.
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

console.log('═══════════════════════════════════════════════════════');
console.log('  GRAVIX – Direct Gemini API Test');
console.log('═══════════════════════════════════════════════════════\n');

// ── Step 1: Validate environment ────────────────────────────────────────────
console.log('📋 Step 1: Checking environment variables...');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error('\n❌ [CONFIG ERROR] GEMINI_API_KEY not found in environment variables.');
    console.error('   → Make sure your .env file contains: GEMINI_API_KEY=your_key_here');
    console.error('   → Get a key from: https://aistudio.google.com/apikey\n');
    process.exit(1);
}

const maskedKey = apiKey.substring(0, 8) + '...' + apiKey.slice(-4);
console.log(`   ✅ GEMINI_API_KEY loaded: ${maskedKey}`);
console.log(`   ✅ Key length: ${apiKey.length} characters\n`);

// ── Step 2: Initialize client ───────────────────────────────────────────────
console.log('📋 Step 2: Initializing Gemini client...');

const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI, model;
try {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    console.log('   ✅ Client initialized (model: gemini-2.0-flash)\n');
} catch (error) {
    console.error(`\n❌ Failed to initialize Gemini client: ${error.message}`);
    console.error('   Stack:', error.stack);
    process.exit(1);
}

// ── Step 3: Send test prompt ────────────────────────────────────────────────
async function runTest() {
    console.log('📋 Step 3: Sending test prompt to Gemini...');

    const testPrompt = `
You are an expert fitness coach. Generate a short workout plan in JSON format.

Requirements:
- Goal: build muscle
- Level: beginner
- Equipment: full gym
- Create only 2 days (keep it short for testing)
- Each day: 2-3 exercises with sets and reps

Respond ONLY with valid JSON. No markdown, no explanation.
Format:
{
  "planName": "string",
  "goal": "string",
  "level": "string",
  "days": [
    {
      "day": "Monday",
      "focus": "string",
      "isRestDay": false,
      "exercises": [
        { "name": "string", "sets": 3, "reps": "8-12", "restSeconds": 60 }
      ],
      "estimatedMinutes": 30
    }
  ]
}
`;

    const startTime = Date.now();

    try {
        console.log('   ⏳ Waiting for Gemini response...\n');

        const result = await model.generateContent(testPrompt);
        const response = result.response;
        const text = response.text();
        const elapsed = Date.now() - startTime;

        console.log('───────────────────────────────────────────────────────');
        console.log('📤 RAW GEMINI RESPONSE:');
        console.log('───────────────────────────────────────────────────────');
        console.log(text);
        console.log('───────────────────────────────────────────────────────\n');

        console.log(`   ⏱️  Response time: ${elapsed}ms`);
        console.log(`   📏 Response length: ${text.length} characters\n`);

        // ── Step 4: Parse JSON ──────────────────────────────────────────────
        console.log('📋 Step 4: Parsing JSON response...');
        try {
            const cleaned = text
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();
            const parsed = JSON.parse(cleaned);

            console.log('   ✅ JSON parsed successfully\n');

            console.log('───────────────────────────────────────────────────────');
            console.log('📊 PARSED PLAN STRUCTURE:');
            console.log('───────────────────────────────────────────────────────');
            console.log(`   Plan Name: ${parsed.planName || 'N/A'}`);
            console.log(`   Goal: ${parsed.goal || 'N/A'}`);
            console.log(`   Level: ${parsed.level || 'N/A'}`);

            if (parsed.days) {
                console.log(`   Days: ${parsed.days.length}`);
                parsed.days.forEach((day, i) => {
                    const name = day.day || day.name || `Day ${i + 1}`;
                    const exCount = day.exercises?.length || 0;
                    console.log(`     ${name}: ${day.focus || 'N/A'} (${exCount} exercises)`);
                    if (day.exercises) {
                        day.exercises.forEach((ex) => {
                            console.log(`       → ${ex.name}: ${ex.sets}x${ex.reps}`);
                        });
                    }
                });
            } else if (parsed.weeks) {
                console.log(`   Weeks: ${parsed.weeks.length}`);
            }

            console.log('───────────────────────────────────────────────────────\n');

        } catch (parseError) {
            console.error('   ❌ JSON parse failed:', parseError.message);
            console.error('   This means Gemini returned non-JSON text.\n');
        }

        // ── Final Result ────────────────────────────────────────────────────
        console.log('═══════════════════════════════════════════════════════');
        console.log('  ✅ TEST PASSED – Gemini API is working!');
        console.log(`  ⏱️  Total time: ${elapsed}ms`);
        console.log('═══════════════════════════════════════════════════════\n');

    } catch (error) {
        const elapsed = Date.now() - startTime;

        console.error('\n═══════════════════════════════════════════════════════');
        console.error('  ❌ TEST FAILED – Gemini API error');
        console.error('═══════════════════════════════════════════════════════\n');

        console.error(`   ⏱️  Failed after: ${elapsed}ms`);
        console.error(`   Error name: ${error.name}`);
        console.error(`   Error message: ${error.message}`);
        console.error(`   Status: ${error.status || error.statusCode || 'N/A'}`);

        // ── Diagnose error ──────────────────────────────────────────────────
        const msg = (error.message || '').toLowerCase();
        console.error('\n📋 Diagnosis:');

        if (msg.includes('api key') || msg.includes('api_key_invalid') || error.status === 401) {
            console.error('   → INVALID API KEY. Check your GEMINI_API_KEY in .env');
            console.error('   → Get a valid key from: https://aistudio.google.com/apikey');
        } else if (msg.includes('rate limit') || msg.includes('resource exhausted') || error.status === 429) {
            console.error('   → RATE LIMIT EXCEEDED. Wait a few minutes and try again.');
            console.error('   → Consider upgrading your Gemini API quota.');
        } else if (msg.includes('model') && msg.includes('not found')) {
            console.error('   → MODEL NOT FOUND. The model "gemini-1.5-pro" may not be available.');
            console.error('   → Try "gemini-pro" or check available models.');
        } else if (msg.includes('quota') || msg.includes('billing')) {
            console.error('   → QUOTA EXCEEDED. Check your Google Cloud billing.');
        } else if (msg.includes('fetch') || msg.includes('econnrefused') || msg.includes('network')) {
            console.error('   → NETWORK ERROR. Check your internet connection.');
        } else {
            console.error('   → UNKNOWN ERROR. See full stack trace below.');
        }

        console.error('\n📋 Full error stack:');
        console.error(error.stack);
        console.error('\n');

        process.exit(1);
    }
}

runTest();

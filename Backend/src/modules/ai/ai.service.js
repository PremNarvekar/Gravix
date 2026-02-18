const { GoogleGenerativeAI } = require('@google/generative-ai');
const env = require('../../shared/config/env');
const logger = require('../../shared/utils/logger');
const { AppError } = require('../../shared/middleware/errorHandler');

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

/**
 * Helper: Generate content from Gemini with error handling
 */
const generateContent = async (prompt) => {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    logger.error(`[AI ERROR] Gemini API call failed: ${error.message}`);
    throw new AppError('AI Service temporarily unavailable', 503);
  }
};

/**
 * Validate the structure of the generated plan
 */
const validatePlanStructure = (plan) => {
  if (!plan.schedule || !Array.isArray(plan.schedule)) return false;
  // Basic check for at least one day with exercises
  const hasValidDay = plan.schedule.some(day =>
    day.day && Array.isArray(day.exercises) && day.exercises.length > 0
  );
  return hasValidDay;
};

/**
 * Generate a personalized workout plan using Gemini
 */
const generateWorkoutPlan = async (userProfile, preferences) => {
  logger.info(`[AI] Generating plan for user: ${userProfile.name}, Goal: ${preferences.goal}`);

  const prompt = `
    You are an expert fitness trainer. Create a highly personalized, detailed weekly workout plan for the following user.
    
    User Profile:
    - Name: ${userProfile.name}
    - Age: ${userProfile.age || 'N/A'}
    - Gender: ${userProfile.gender || 'N/A'}
    - Fitness Level: ${preferences.level} (Beginner/Intermediate/Advanced)
    - Primary Goal: ${preferences.goal} (e.g., Muscle Gain, Weight Loss, Endurance)
    - Available Equipment: ${preferences.equipment} (e.g., Full Gym, Dumbbells only, Bodyweight)
    - Days available per week: ${preferences.daysPerWeek || 4}
    - Injuries/limitations: ${preferences.limitations || 'None'}

    Requirements:
    1. Structure the response valid JSON ONLY. No markdown formatting.
    2. The JSON must follow this exact schema:
    {
      "overview": "Brief summary of the plan's focus and strategy",
      "schedule": [
        {
          "day": "Monday",
          "focus": "Upper Body Strength",
          "exercises": [
            {
              "name": "Bench Press",
              "sets": "3",
              "reps": "8-12",
              "notes": "Focus on controlled eccentric phase"
            }
          ]
        }
      ]
    }
    3. Include 5-7 exercises per workout day.
    4. Ensure progressive overload principles are implied in notes.
    5. Add rest days where appropriate.
    `;

  try {
    const responseText = await generateContent(prompt);

    // Sanitize response (remove markdown code blocks if present)
    const cleanedResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let plan;
    try {
      plan = JSON.parse(cleanedResponse);
    } catch (parseError) {
      logger.error(`[AI ERROR] JSON Parse failed. Raw response: ${responseText}`);
      throw new AppError('Failed to parse AI plan', 500);
    }

    if (!validatePlanStructure(plan)) {
      logger.warn('[AI WARNING] Generated plan failed validation');
      throw new AppError('Generated plan structure invalid', 500);
    }

    return plan;

  } catch (error) {
    logger.error(`[AI ERROR] Plan generation failed: ${error.message}`);
    throw error; // Re-throw to be handled by controller
  }
};

/**
 * Generate a holistic 30-day improvement plan based on gym and activity data.
 * 
 * @param {object} profile - User profile (goal, level, measurements)
 * @param {object} gymStats - Aggregated gym workout stats
 * @param {object} activityStats - Aggregated cardio/activity stats
 * @returns {Promise<object>} Structured 30-day plan
 */
const generateHolisticPlan = async (profile, gymStats, activityStats) => {
  logger.info(`[AI] Generating holistic plan for ${profile.goal}`);

  const prompt = `
You are an expert health and performance analyst. Analyze this user's data and provide a 30-day improvement plan.

User Profile:
- Goal: ${profile.goal}
- Level: ${profile.level}
- Weight: ${profile.weight}kg, Height: ${profile.height}cm

Recent Performance (Last 30 Days):
- Gym Workouts: ${gymStats.count} sessions, Total Volume: ${gymStats.totalVolume}kg
- Cardio/Activity: ${activityStats.count} sessions
- Total Distance: ${activityStats.totalDistance}km
- Total Steps: ${activityStats.totalSteps}
- Avg Calorie Burn: ${activityStats.avgCalories} per session

Requirements:
1. Analyze strengths and weaknesses based on the balance between gym and cardio.
2. Identify plateaus or imbalances (e.g., high volume but low cardio, or vice versa).
3. Create a structured 30-day strategy.

Respond ONLY with valid JSON.
Format:
{
  "analysis": {
    "currentPerformance": "string (1-2 sentences summary)",
    "strengthAnalysis": "string",
    "cardioAnalysis": "string",
    "riskFlags": ["string"]
  },
  "strategy": {
    "focus": "string",
    "weeklyTarget": "string",
    "improvementPlan": [
      { "week": 1, "focus": "string", "action": "string" },
      { "week": 2, "focus": "string", "action": "string" },
      { "week": 3, "focus": "string", "action": "string" },
      { "week": 4, "focus": "string", "action": "string" }
    ]
  }
}
`;

  try {
    const responseText = await generateContent(prompt);

    // Clean and parse
    const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const plan = JSON.parse(cleaned);

    return plan;
  } catch (error) {
    logger.error(`[AI ERROR] Holistic plan generation failed: ${error.message}`);
    throw new AppError('Failed to generate holistic plan', 500);
  }
};

module.exports = { generateWorkoutPlan, validatePlanStructure, generateHolisticPlan };

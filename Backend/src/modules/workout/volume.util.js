/**
 * ─── Volume Calculation Utility ────────────────────────────────────────────
 *
 * Calculates total training volume from exercises.
 * Total Volume = Σ (reps × weight) for all sets across all exercises.
 *
 * This is isolated as a pure utility for easy unit testing.
 */

/**
 * Calculate total volume for a workout.
 * @param {Array<{ name: string, sets: Array<{ reps: number, weight: number }> }>} exercises
 * @returns {number} Total volume (sum of reps × weight for every set)
 */
const calculateTotalVolume = (exercises) => {
    if (!exercises || !Array.isArray(exercises)) return 0;

    return exercises.reduce((total, exercise) => {
        if (!exercise.sets || !Array.isArray(exercise.sets)) return total;

        const exerciseVolume = exercise.sets.reduce((sum, set) => {
            const reps = Number(set.reps) || 0;
            const weight = Number(set.weight) || 0;
            return sum + reps * weight;
        }, 0);

        return total + exerciseVolume;
    }, 0);
};

module.exports = { calculateTotalVolume };

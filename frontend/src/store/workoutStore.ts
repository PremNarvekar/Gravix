import { create } from 'zustand';
import type { Exercise, ExerciseSet } from '@/lib/api';

interface WorkoutState {
    exercises: Exercise[];
    notes: string;
    addExercise: (name: string) => void;
    removeExercise: (index: number) => void;
    addSet: (exerciseIndex: number, set: ExerciseSet) => void;
    removeSet: (exerciseIndex: number, setIndex: number) => void;
    updateSet: (exerciseIndex: number, setIndex: number, set: ExerciseSet) => void;
    setNotes: (notes: string) => void;
    getTotalVolume: () => number;
    getTotalSets: () => number;
    reset: () => void;
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
    exercises: [],
    notes: '',

    addExercise: (name) =>
        set((s) => ({ exercises: [...s.exercises, { name, sets: [] }] })),

    removeExercise: (index) =>
        set((s) => ({ exercises: s.exercises.filter((_, i) => i !== index) })),

    addSet: (exerciseIndex, newSet) =>
        set((s) => ({
            exercises: s.exercises.map((ex, i) =>
                i === exerciseIndex ? { ...ex, sets: [...ex.sets, newSet] } : ex
            ),
        })),

    removeSet: (exerciseIndex, setIndex) =>
        set((s) => ({
            exercises: s.exercises.map((ex, i) =>
                i === exerciseIndex
                    ? { ...ex, sets: ex.sets.filter((_, si) => si !== setIndex) }
                    : ex
            ),
        })),

    updateSet: (exerciseIndex, setIndex, updatedSet) =>
        set((s) => ({
            exercises: s.exercises.map((ex, i) =>
                i === exerciseIndex
                    ? { ...ex, sets: ex.sets.map((st, si) => (si === setIndex ? updatedSet : st)) }
                    : ex
            ),
        })),

    setNotes: (notes) => set({ notes }),

    getTotalVolume: () => {
        const { exercises } = get();
        return exercises.reduce(
            (total, ex) =>
                total + ex.sets.reduce((sum, s) => sum + s.reps * s.weight, 0),
            0
        );
    },

    getTotalSets: () => {
        const { exercises } = get();
        return exercises.reduce((total, ex) => total + ex.sets.length, 0);
    },

    reset: () => set({ exercises: [], notes: '' }),
}));

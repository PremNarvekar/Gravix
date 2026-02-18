import { create } from 'zustand';
import { getLevelFromXP } from '@/lib/helpers';

interface GamificationState {
    xp: number;
    streak: number;
    totalWorkouts: number;
    lastWorkoutDate: string | null;
    animatingXP: number;
    addXP: (amount: number) => void;
    setStats: (data: { xp: number; streak: number; totalWorkouts: number; lastWorkoutDate: string | null }) => void;
    getLevel: () => ReturnType<typeof getLevelFromXP>;
    triggerXPAnimation: (amount: number) => void;
}

export const useGamificationStore = create<GamificationState>((set, get) => ({
    xp: 0,
    streak: 0,
    totalWorkouts: 0,
    lastWorkoutDate: null,
    animatingXP: 0,

    addXP: (amount) => set((s) => ({ xp: s.xp + amount })),

    setStats: (data) => set(data),

    getLevel: () => getLevelFromXP(get().xp),

    triggerXPAnimation: (amount) => {
        set({ animatingXP: amount });
        setTimeout(() => set({ animatingXP: 0 }), 2000);
    },
}));

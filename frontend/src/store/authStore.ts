import { create } from 'zustand';
import type { User } from '@/lib/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    setUser: (user: User) => void;
    logout: () => void;
    hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    setAuth: (user, token) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('gravix_token', token);
            document.cookie = `gravix_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        }
        set({ user, token, isAuthenticated: true });
    },

    setUser: (user) => set({ user }),

    logout: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('gravix_token');
            document.cookie = 'gravix_token=; path=/; max-age=0';
        }
        set({ user: null, token: null, isAuthenticated: false });
    },

    hydrate: () => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('gravix_token');
            if (token) {
                set({ token, isAuthenticated: true });
            }
        }
    },
}));

import api from './axios';
import { API } from './constants';

// ─── Types ─────────────────────────────────────────────────────────────────
export interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    subscription: string;
    createdAt: string;
    profile?: {
        weight: number;
        height: number;
        goal: string;
        level: string;
    };
}

export interface ExerciseSet {
    reps: number;
    weight: number;
}

export interface Exercise {
    name: string;
    sets: ExerciseSet[];
}

export interface Workout {
    _id: string;
    userId: string;
    date: string;
    exercises: Exercise[];
    totalVolume: number;
    notes?: string;
    createdAt: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

// ─── Auth API ──────────────────────────────────────────────────────────────
export const authApi = {
    register: (data: { name: string; email: string; password: string }) =>
        api.post<ApiResponse<{ user: User; token: string }>>(API.AUTH.REGISTER, data),

    login: (data: { email: string; password: string }) =>
        api.post<ApiResponse<{ user: User; token: string }>>(API.AUTH.LOGIN, data),

    getProfile: () =>
        api.get<ApiResponse<{ user: User }>>(API.AUTH.ME),
};

// ─── Workout API ───────────────────────────────────────────────────────────
export const workoutApi = {
    create: (data: { exercises: Exercise[]; notes?: string }) =>
        api.post<ApiResponse<{ workout: Workout }>>(API.WORKOUTS, data),

    getAll: (params?: { page?: number; limit?: number }) =>
        api.get<ApiResponse<{ workouts: Workout[]; pagination: { page: number; pages: number; total: number } }>>(
            API.WORKOUTS,
            { params }
        ),

    getById: (id: string) =>
        api.get<ApiResponse<{ workout: Workout }>>(`${API.WORKOUTS}/${id}`),

    update: (id: string, data: Partial<{ exercises: Exercise[]; notes: string }>) =>
        api.put<ApiResponse<{ workout: Workout }>>(`${API.WORKOUTS}/${id}`, data),

    delete: (id: string) =>
        api.delete(`${API.WORKOUTS}/${id}`),
};

// ─── AI API ────────────────────────────────────────────────────────────────
export const aiApi = {
    generatePlan: (data: { goal: string; level: string; equipment: string }) =>
        api.post<ApiResponse<{ plan: Record<string, unknown> }>>(API.AI.GENERATE_PLAN, data),
};

export default api;

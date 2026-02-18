'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { workoutApi, type Exercise } from '@/lib/api';
import { toast } from 'sonner';

export function useWorkouts(page = 1, limit = 10) {
    return useQuery({
        queryKey: ['workouts', page, limit],
        queryFn: async () => {
            const res = await workoutApi.getAll({ page, limit });
            return res.data.data;
        },
        staleTime: 2 * 60 * 1000,
    });
}

export function useCreateWorkout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { exercises: Exercise[]; notes?: string }) =>
            workoutApi.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workouts'] });
            toast.success('Workout saved!');
        },
        onError: (err: { response?: { data?: { message?: string } } }) => {
            toast.error(err.response?.data?.message || 'Failed to save workout');
        },
    });
}

export function useDeleteWorkout() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => workoutApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['workouts'] });
            toast.success('Workout deleted');
        },
        onError: () => {
            toast.error('Failed to delete workout');
        },
    });
}

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface DailyActivityStats {
    steps: number;
    calories: number;
    distance: number;
    duration: number;
}

export function useActivityStats(period: 'day' | 'week' | 'month' = 'day') {
    return useQuery({
        queryKey: ['activityStats', period],
        queryFn: async () => {
            // For now, the backend /analytics endpoint supports 'week', 'month', 'year'.
            // We might need to tweak backend for 'today' or just use 'week' and filter in valid implementation.
            // But let's assume we use 'week' to get general stats for now or add 'day' support.
            const { data } = await api.get(`/activity/analytics?period=${period}`);
            return data.stats;
        },
        initialData: {
            totalSteps: 0,
            totalCalories: 0,
            totalDistance: 0,
            totalDuration: 0,
            count: 0
        }
    });
}

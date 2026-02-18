'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function useLogin() {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: (data: { email: string; password: string }) => authApi.login(data),
        onSuccess: (res) => {
            const { user, token } = res.data.data;
            setAuth(user, token);
            toast.success('Welcome back!');
            router.push('/dashboard');
        },
        onError: (err: { response?: { data?: { message?: string } } }) => {
            toast.error(err.response?.data?.message || 'Login failed');
        },
    });
}

export function useRegister() {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: (data: { name: string; email: string; password: string }) =>
            authApi.register(data),
        onSuccess: (res) => {
            const { user, token } = res.data.data;
            setAuth(user, token);
            toast.success('Account created!');
            router.push('/dashboard');
        },
        onError: (err: { response?: { data?: { message?: string } } }) => {
            toast.error(err.response?.data?.message || 'Registration failed');
        },
    });
}

export function useProfile() {
    const { isAuthenticated, setUser } = useAuthStore();

    return useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const res = await authApi.getProfile();
            setUser(res.data.data.user);
            return res.data.data.user;
        },
        enabled: isAuthenticated,
        retry: 1,
        staleTime: 5 * 60 * 1000,
    });
}

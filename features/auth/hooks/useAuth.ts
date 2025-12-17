/**
 * Auth Hooks
 * 
 * React Query hooks for authentication operations.
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi } from '../api';
import { useAuthStore, useAuthActions } from '../store';
import { LoginCredentials, RegisterData } from '../types';

/**
 * Hook for login mutation
 */
export function useLogin() {
    const { login } = useAuthActions();

    return useMutation({
        mutationKey: ['auth', 'login'],
        mutationFn: (credentials: LoginCredentials) => authApi.login(credentials),
        onSuccess: (data) => {
            console.log('✅ [AUTH HOOK] Login success, storing user:', {
                userId: data.user?.id,
                email: data.user?.email,
                hasTokens: !!data.tokens,
            });
            login(data.user, data.tokens);
        },
        onError: (error) => {
            console.error('❌ [AUTH HOOK] Login failed:', error);
        },
    });
}

/**
 * Hook for register mutation
 */
export function useRegister() {
    const { login } = useAuthActions();

    return useMutation({
        mutationKey: ['auth', 'register'],
        mutationFn: (data: RegisterData) => authApi.register(data),
        onSuccess: (data) => {
            console.log('✅ [AUTH HOOK] Register success, storing user:', {
                userId: data.user?.id,
                email: data.user?.email,
                hasTokens: !!data.tokens,
            });
            login(data.user, data.tokens);
        },
        onError: (error) => {
            console.error('❌ [AUTH HOOK] Registration failed:', error);
        },
    });
}

/**
 * Hook for logout mutation
 */
export function useLogout() {
    const { logout } = useAuthActions();

    return useMutation({
        mutationKey: ['auth', 'logout'],
        mutationFn: async () => {
            try {
                await authApi.logout();
            } catch {
                // Proceed with local logout even if server fails
                console.warn('⚠️ [AUTH] Server logout failed, proceeding with local logout');
            }
        },
        onSettled: () => {
            logout();
        },
    });
}

/**
 * Hook for getting current user
 */
export function useCurrentUser() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    return useQuery({
        queryKey: ['auth', 'me'],
        queryFn: () => authApi.getMe(),
        enabled: isAuthenticated,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
}

/**
 * Hook for forgot password mutation
 */
export function useForgotPassword() {
    return useMutation({
        mutationKey: ['auth', 'forgot-password'],
        mutationFn: (email: string) => authApi.forgotPassword(email),
    });
}

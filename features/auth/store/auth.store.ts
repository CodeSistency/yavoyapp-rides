/**
 * Auth Store
 * 
 * Zustand store for managing authentication state.
 * Persisted using MMKV for fast, synchronous access.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { zustandAuthStorage, clearAllStorage } from '@/shared/storage';
import { setAuthTokenGetter } from '@/shared/api';
import { User, AuthTokens } from '../types';

interface AuthState {
    // State
    user: User | null;
    tokens: AuthTokens | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    _hasRehydrated: boolean;

    // Actions
    setUser: (user: User) => void;
    setTokens: (tokens: AuthTokens) => void;
    login: (user: User, tokens: AuthTokens) => void;
    logout: () => void;
    updateUser: (updates: Partial<User>) => void;
    setHasRehydrated: (value: boolean) => void;
    setIsLoading: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    devtools(
        persist(
            (set, get) => ({
                // Initial state
                user: null,
                tokens: null,
                isAuthenticated: false,
                isLoading: true,
                _hasRehydrated: false,

                // Actions
                setUser: (user) => set({ user }),

                setTokens: (tokens) => set({ tokens }),

                login: (user, tokens) => {
                    console.log('✅ [AUTH] User logged in:', user.email);
                    set({ user, tokens, isAuthenticated: true, isLoading: false });
                },

                logout: () => {
                    console.log('🚪 [AUTH] User logged out');
                    clearAllStorage();
                    set({
                        user: null,
                        tokens: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                },

                updateUser: (updates) => {
                    const { user } = get();
                    if (user) {
                        set({ user: { ...user, ...updates } });
                    }
                },

                setHasRehydrated: (value) => set({ _hasRehydrated: value }),

                setIsLoading: (value) => set({ isLoading: value }),
            }),
            {
                name: 'auth-storage',
                storage: zustandAuthStorage,
                // Only persist essential auth data
                partialize: (state) => ({
                    user: state.user,
                    tokens: state.tokens,
                    isAuthenticated: state.isAuthenticated,
                }) as AuthState,
                onRehydrateStorage: () => {
                    console.log('🔄 [AUTH] Rehydrating auth state...');

                    return (state, error) => {
                        // Use setTimeout to ensure store is fully initialized
                        setTimeout(() => {
                            try {
                                if (error) {
                                    console.error('❌ [AUTH] Rehydration error:', error);
                                    useAuthStore.setState({ _hasRehydrated: true, isLoading: false });
                                    return;
                                }

                                if (state?.tokens?.accessToken) {
                                    console.log('✅ [AUTH] Session restored');
                                    // Merge the rehydrated state
                                    useAuthStore.setState({
                                        user: state.user,
                                        tokens: state.tokens,
                                        isAuthenticated: true,
                                        _hasRehydrated: true,
                                        isLoading: false
                                    });
                                } else {
                                    console.log('ℹ️ [AUTH] No session to restore');
                                    useAuthStore.setState({ _hasRehydrated: true, isLoading: false });
                                }
                            } catch (err) {
                                console.error('❌ [AUTH] Rehydration callback error:', err);
                                useAuthStore.setState({ _hasRehydrated: true, isLoading: false });
                            }
                        }, 0);
                    };
                },
            }
        ),
        { name: 'auth-store' }
    )
);

// Setup auth token getter for API client
setAuthTokenGetter(() => useAuthStore.getState().tokens?.accessToken ?? null);

// Selectors
export const useUser = () => useAuthStore((s) => s.user);
export const useIsAuthenticated = () => useAuthStore((s) => s.isAuthenticated);
export const useAuthTokens = () => useAuthStore((s) => s.tokens);
export const useAuthLoading = () => useAuthStore((s) => s.isLoading);
export const useAuthHasRehydrated = () => useAuthStore((s) => s._hasRehydrated);

// Auth actions hook
export const useAuthActions = () => {
    const login = useAuthStore((s) => s.login);
    const logout = useAuthStore((s) => s.logout);
    const updateUser = useAuthStore((s) => s.updateUser);

    return { login, logout, updateUser };
};

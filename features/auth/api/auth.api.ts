/**
 * Auth API Service
 */

import { fetchClient, ApiResponse } from '@/shared/api';
import {
    LoginCredentials,
    RegisterData,
    AuthResponse,
    User,
    RefreshTokenResponse,
} from '../types';
import { authEndpoints } from './endpoints';

// Backend response format (different from frontend types)
interface BackendAuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: number;
        email: string;
        name: string;
    };
}

export const authApi = {
    /**
     * Login with email and password
     */
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        console.log('🔐 [AUTH API] Login request:', {
            url: authEndpoints.login,
            email: credentials.email,
        });

        try {
            const response = await fetchClient<ApiResponse<BackendAuthResponse>, LoginCredentials>({
                method: 'POST',
                url: authEndpoints.login,
                body: credentials,
            });

            console.log('📦 [AUTH API] Login raw response:', JSON.stringify(response, null, 2));

            // Transform backend response to frontend format
            const transformedResponse: AuthResponse = {
                user: response.data.user,
                tokens: {
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                },
            };

            console.log('✅ [AUTH API] Login transformed response:', {
                userId: transformedResponse.user.id,
                email: transformedResponse.user.email,
                hasAccessToken: !!transformedResponse.tokens.accessToken,
                hasRefreshToken: !!transformedResponse.tokens.refreshToken,
            });

            return transformedResponse;
        } catch (error) {
            console.error('❌ [AUTH API] Login error:', {
                message: error instanceof Error ? error.message : 'Unknown error',
                details: error,
            });
            throw error;
        }
    },

    /**
     * Register new user
     */
    register: async (data: RegisterData): Promise<AuthResponse> => {
        console.log('📝 [AUTH API] Register request:', {
            url: authEndpoints.register,
            email: data.email,
            firstName: data.firstName,
            lastname: data.lastname,
        });

        try {
            const response = await fetchClient<ApiResponse<BackendAuthResponse>, RegisterData>({
                method: 'POST',
                url: authEndpoints.register,
                body: data,
            });

            console.log('📦 [AUTH API] Register raw response:', JSON.stringify(response, null, 2));

            // Transform backend response to frontend format
            const transformedResponse: AuthResponse = {
                user: response.data.user,
                tokens: {
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                },
            };

            console.log('✅ [AUTH API] Register transformed response:', {
                userId: transformedResponse.user.id,
                email: transformedResponse.user.email,
                hasAccessToken: !!transformedResponse.tokens.accessToken,
                hasRefreshToken: !!transformedResponse.tokens.refreshToken,
            });

            return transformedResponse;
        } catch (error) {
            console.error('❌ [AUTH API] Register error:', {
                message: error instanceof Error ? error.message : 'Unknown error',
                details: error,
            });
            throw error;
        }
    },

    /**
     * Get current user profile
     */
    getMe: async (): Promise<User> => {
        const response = await fetchClient<ApiResponse<User>>({
            method: 'GET',
            url: authEndpoints.me,
            requiresAuth: true,
        });
        return response.data;
    },

    /**
     * Refresh access token
     */
    refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
        const response = await fetchClient<ApiResponse<RefreshTokenResponse>, { refreshToken: string }>({
            method: 'POST',
            url: authEndpoints.refresh,
            body: { refreshToken },
        });
        return response.data;
    },

    /**
     * Logout (invalidate tokens on server)
     */
    logout: async (): Promise<void> => {
        await fetchClient<ApiResponse<void>>({
            method: 'POST',
            url: authEndpoints.logout,
            requiresAuth: true,
        });
    },

    /**
     * Request password reset
     */
    forgotPassword: async (email: string): Promise<void> => {
        await fetchClient<ApiResponse<void>, { email: string }>({
            method: 'POST',
            url: authEndpoints.forgotPassword,
            body: { email },
        });
    },
};

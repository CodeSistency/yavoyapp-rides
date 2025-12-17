/**
 * Auth API Endpoints
 * 
 * Uses type-safe versioning utility.
 */

import { authApi } from '@/shared/api/versioning';

export const authEndpoints = {
    login: authApi.endpoint('/login'),
    register: authApi.endpoint('/register'),
    logout: authApi.endpoint('/logout'),
    refresh: authApi.endpoint('/refresh'),
    me: authApi.endpoint('/profile'),
    forgotPassword: authApi.endpoint('/forgot-password'),
    resetPassword: authApi.endpoint('/reset-password'),
    verifyEmail: authApi.endpoint('/verify-email'),
    resendVerification: authApi.endpoint('/resend-verification'),
} as const;

export type AuthEndpoints = typeof authEndpoints;


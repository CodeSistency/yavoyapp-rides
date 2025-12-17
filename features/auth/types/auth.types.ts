/**
 * Auth Feature - Types
 */

export interface User {
    id: number;
    email: string;
    name: string;
    phone?: string;
    photoUrl?: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    firstName: string;
    lastname: string;
    email: string;
    phone?: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    tokens: AuthTokens;
}

export interface RefreshTokenResponse {
    accessToken: string;
    refreshToken: string;
}

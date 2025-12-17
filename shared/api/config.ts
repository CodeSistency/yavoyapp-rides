/**
 * API Configuration
 * 
 * Central configuration for API and WebSocket endpoints.
 */

export const API_CONFIG = {
    baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3003',
    wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3003/ws',

    // Timeouts
    timeout: 30000,

    // Headers
    defaultHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },

    /**
     * Build URL with API prefix
     */
    withApiPrefix(path: string, version: string = 'v1'): string {
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `/api/${version}${cleanPath}`;
    },

    /**
     * Build full URL
     */
    buildUrl(path: string): string {
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${this.baseUrl}${cleanPath}`;
    },
} as const;

export type ApiConfig = typeof API_CONFIG;

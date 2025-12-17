/**
 * Fetch Client
 * 
 * Type-safe fetch wrapper with authentication support.
 */

import { API_CONFIG } from './config';

export interface FetchOptions<T = unknown> {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    url: string;
    body?: T;
    headers?: Record<string, string>;
    requiresAuth?: boolean;
    timeout?: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    statusCode: number;
}

export class ApiError extends Error {
    constructor(
        message: string,
        public statusCode: number,
        public response?: unknown
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

// Token getter will be set by auth module
let getAuthToken: (() => string | null) | null = null;

export function setAuthTokenGetter(getter: () => string | null) {
    getAuthToken = getter;
}

export async function fetchClient<TResponse, TBody = unknown>(
    options: FetchOptions<TBody>
): Promise<TResponse> {
    const { method, url, body, headers = {}, requiresAuth = false, timeout = API_CONFIG.timeout } = options;

    const fullUrl = url.startsWith('http') ? url : API_CONFIG.buildUrl(url);

    const requestHeaders: Record<string, string> = {
        ...API_CONFIG.defaultHeaders,
        ...headers,
    };

    // Add auth token if required
    if (requiresAuth && getAuthToken) {
        const token = getAuthToken();
        if (token) {
            requestHeaders['Authorization'] = `Bearer ${token}`;
        }
    }

    // Debug logging
    console.log('🌐 [FETCH] Request:', {
        method,
        url: fullUrl,
        hasBody: !!body,
        requiresAuth,
        hasAuthToken: !!requestHeaders['Authorization'],
    });

    if (body) {
        console.log('📤 [FETCH] Request body:', JSON.stringify(body, null, 2));
    }

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(fullUrl, {
            method,
            headers: requestHeaders,
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        console.log('📥 [FETCH] Response status:', response.status, response.statusText);

        // Parse response
        const contentType = response.headers.get('content-type');
        let data: unknown;

        if (contentType?.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        console.log('📥 [FETCH] Response data:', JSON.stringify(data, null, 2));

        // Handle errors
        if (!response.ok) {
            console.error('❌ [FETCH] Error response:', {
                status: response.status,
                data,
            });
            throw new ApiError(
                (data as { message?: string })?.message || `HTTP Error ${response.status}`,
                response.status,
                data
            );
        }

        return data as TResponse;
    } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof ApiError) {
            throw error;
        }

        if ((error as Error).name === 'AbortError') {
            throw new ApiError('Request timeout', 408);
        }

        throw new ApiError(
            (error as Error).message || 'Network error',
            0
        );
    }
}

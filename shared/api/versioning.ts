/**
 * Type-Safe API Versioning Utility
 * 
 * Provides type-safe API version management and endpoint building.
 * Ensures all API calls use consistent versioning across the app.
 */

// ============================================================================
// API Versions
// ============================================================================

/**
 * Supported API versions
 */
export const API_VERSIONS = {
    V1: 'v1',
    V2: 'v2',
} as const;

export type ApiVersion = typeof API_VERSIONS[keyof typeof API_VERSIONS];

// ============================================================================
// API Scopes/Modules
// ============================================================================

/**
 * API scopes define the different API modules/namespaces
 */
export const API_SCOPES = {
    AUTH: 'auth',
    CUSTOMER: 'customer',
    DRIVER: 'driver',
    DELIVERY: 'delivery',
    ADMIN: 'admin',
    COMMON: 'common',
} as const;

export type ApiScope = typeof API_SCOPES[keyof typeof API_SCOPES];

// ============================================================================
// Versioned API Configuration
// ============================================================================

/**
 * Configuration for each API scope with its version
 */
interface VersionedApiConfig {
    version: ApiVersion;
    scope: ApiScope;
}

/**
 * Default versions for each API scope
 * Centralized place to manage API versions
 */
export const SCOPE_VERSIONS: Record<ApiScope, ApiVersion> = {
    [API_SCOPES.AUTH]: API_VERSIONS.V1,
    [API_SCOPES.CUSTOMER]: API_VERSIONS.V1,
    [API_SCOPES.DRIVER]: API_VERSIONS.V1,
    [API_SCOPES.DELIVERY]: API_VERSIONS.V1,
    [API_SCOPES.ADMIN]: API_VERSIONS.V1,
    [API_SCOPES.COMMON]: API_VERSIONS.V1,
};

// ============================================================================
// Endpoint Builder
// ============================================================================

/**
 * Type-safe endpoint builder
 * 
 * @example
 * const authApi = createApiEndpoints(API_SCOPES.AUTH);
 * authApi.endpoint('/login') // => '/v1/auth/login'
 * authApi.endpoint('/users/:id', { id: 123 }) // => '/v1/auth/users/123'
 */
export function createApiEndpoints<S extends ApiScope>(
    scope: S,
    overrideVersion?: ApiVersion
) {
    const version = overrideVersion ?? SCOPE_VERSIONS[scope];
    // Backend uses URI versioning with 'v' prefix, no '/api' prefix
    // Format: /v1/auth/login, NOT /api/v1/auth/login
    const basePrefix = `/${version}/${scope}`;

    return {
        /** The scope of this API */
        scope,

        /** The version being used */
        version,

        /** The base prefix for all endpoints */
        basePrefix,

        /**
         * Build an endpoint path with optional path parameters
         * @param path - The endpoint path (e.g., '/login', '/users/:id')
         * @param params - Optional path parameters to replace
         */
        endpoint<P extends string>(
            path: P,
            params?: Record<string, string | number>
        ): string {
            let fullPath = `${basePrefix}${path.startsWith('/') ? path : `/${path}`}`;

            // Replace path parameters like :id with actual values
            if (params) {
                Object.entries(params).forEach(([key, value]) => {
                    fullPath = fullPath.replace(`:${key}`, String(value));
                });
            }

            return fullPath;
        },

        /**
         * Build an endpoint with query parameters
         * @param path - The endpoint path
         * @param query - Query parameters object
         */
        withQuery(path: string, query: Record<string, string | number | boolean | undefined>): string {
            const endpoint = this.endpoint(path);
            const queryParams = Object.entries(query)
                .filter(([_, value]) => value !== undefined)
                .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
                .join('&');

            return queryParams ? `${endpoint}?${queryParams}` : endpoint;
        },
    };
}

// ============================================================================
// Pre-configured API Instances (Convenience Exports)
// ============================================================================

/**
 * Auth API endpoints builder
 */
export const authApi = createApiEndpoints(API_SCOPES.AUTH);

/**
 * Customer API endpoints builder
 */
export const customerApi = createApiEndpoints(API_SCOPES.CUSTOMER);

/**
 * Driver API endpoints builder
 */
export const driverApi = createApiEndpoints(API_SCOPES.DRIVER);

/**
 * Delivery API endpoints builder
 */
export const deliveryApi = createApiEndpoints(API_SCOPES.DELIVERY);

/**
 * Admin API endpoints builder
 */
export const adminApi = createApiEndpoints(API_SCOPES.ADMIN);

/**
 * Common API endpoints builder
 */
export const commonApi = createApiEndpoints(API_SCOPES.COMMON);

// ============================================================================
// Helper Types
// ============================================================================

/**
 * Extract the return type of createApiEndpoints
 */
export type ApiEndpoints = ReturnType<typeof createApiEndpoints>;

/**
 * Type for endpoint definitions
 */
export type EndpointDefinition = {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
};

// ============================================================================
// Usage Examples (in comments for reference)
// ============================================================================

/*
 * Example usage:
 * 
 * // In feature API file:
 * import { authApi } from '@/shared/api/versioning';
 * 
 * export const authEndpoints = {
 *   login: authApi.endpoint('/login'),           // => '/api/v1/auth/login'
 *   logout: authApi.endpoint('/logout'),         // => '/api/v1/auth/logout'
 *   user: (id: number) => authApi.endpoint('/users/:id', { id }), // => '/api/v1/auth/users/123'
 * };
 * 
 * // For a different version:
 * const authV2 = createApiEndpoints(API_SCOPES.AUTH, API_VERSIONS.V2);
 * authV2.endpoint('/login') // => '/api/v2/auth/login'
 */

/**
 * Storage Adapter
 * 
 * Provides Zustand-compatible storage for state persistence.
 * Uses in-memory storage for development with optional MMKV when available.
 */

import { createJSONStorage, StateStorage } from 'zustand/middleware';

// ============================================================================
// In-Memory Storage (Works everywhere)
// ============================================================================

/**
 * Simple in-memory storage that works in all environments
 */
class InMemoryStorage {
    private store = new Map<string, string>();
    private id: string;

    constructor(id: string) {
        this.id = id;
    }

    getString(key: string): string | undefined {
        return this.store.get(key);
    }

    set(key: string, value: string): void {
        this.store.set(key, value);
    }

    delete(key: string): void {
        this.store.delete(key);
    }

    clearAll(): void {
        this.store.clear();
    }

    getAllKeys(): string[] {
        return Array.from(this.store.keys());
    }
}

// ============================================================================
// Storage Instances
// ============================================================================

const authStorage = new InMemoryStorage('auth-storage');
const rideStorage = new InMemoryStorage('ride-storage');
const settingsStorage = new InMemoryStorage('settings-storage');
const genericStorage = new InMemoryStorage('generic-storage');

/**
 * Create a Zustand-compatible StateStorage
 */
function createStateStorage(storage: InMemoryStorage): StateStorage {
    return {
        getItem: (name: string): string | null => {
            const value = storage.getString(name);
            return value ?? null;
        },
        setItem: (name: string, value: string): void => {
            storage.set(name, value);
        },
        removeItem: (name: string): void => {
            storage.delete(name);
        },
    };
}

// Create StateStorage adapters
const authStateStorage = createStateStorage(authStorage);
const rideStateStorage = createStateStorage(rideStorage);
const settingsStateStorage = createStateStorage(settingsStorage);

/**
 * Zustand storage adapters wrapped with createJSONStorage
 * Use these with Zustand persist middleware
 */
export const zustandAuthStorage = createJSONStorage(() => authStateStorage);
export const zustandRideStorage = createJSONStorage(() => rideStateStorage);
export const zustandSettingsStorage = createJSONStorage(() => settingsStateStorage);

// Direct storage access
export const storage = {
    auth: authStorage,
    ride: rideStorage,
    settings: settingsStorage,
    generic: genericStorage,
};

/**
 * Clear all storage (useful for logout)
 */
export function clearAllStorage(): void {
    authStorage.clearAll();
    rideStorage.clearAll();
    settingsStorage.clearAll();
    genericStorage.clearAll();
}

/**
 * Get storage size info
 */
export function getStorageInfo() {
    return {
        auth: authStorage.getAllKeys().length,
        ride: rideStorage.getAllKeys().length,
        settings: settingsStorage.getAllKeys().length,
        generic: genericStorage.getAllKeys().length,
    };
}

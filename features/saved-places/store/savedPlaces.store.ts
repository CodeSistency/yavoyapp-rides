/**
 * Saved Places Store
 * 
 * Zustand store for managing saved locations (home, work, favorites).
 * Persisted with MMKV.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { SavedPlace, SavedPlaceType, SavedPlacesState } from '../types/savedPlaces.types';

interface SavedPlacesActions {
    // CRUD
    addPlace: (place: Omit<SavedPlace, 'id' | 'createdAt' | 'updatedAt'>) => void;
    updatePlace: (id: string, updates: Partial<Omit<SavedPlace, 'id'>>) => void;
    removePlace: (id: string) => void;

    // Getters
    getPlaceByType: (type: SavedPlaceType) => SavedPlace | undefined;
    getFavorites: () => SavedPlace[];

    // Utilities
    setLoading: (loading: boolean) => void;
    clearAll: () => void;
}

type SavedPlacesStore = SavedPlacesState & SavedPlacesActions;

const initialState: SavedPlacesState = {
    places: [],
    isLoading: false,
};

// Simple ID generator
const generateId = () => `place_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const useSavedPlacesStore = create<SavedPlacesStore>()(
    devtools(
        persist(
            (set, get) => ({
                ...initialState,

                addPlace: (placeData) => {
                    const now = Date.now();
                    const newPlace: SavedPlace = {
                        ...placeData,
                        id: generateId(),
                        createdAt: now,
                        updatedAt: now,
                    };

                    set((state) => {
                        // For home/work, replace existing if any
                        if (placeData.type === 'home' || placeData.type === 'work') {
                            const filtered = state.places.filter((p) => p.type !== placeData.type);
                            return { places: [...filtered, newPlace] };
                        }
                        return { places: [...state.places, newPlace] };
                    });

                    console.log('📍 [SAVED_PLACES] Added place:', newPlace.name);
                },

                updatePlace: (id, updates) => {
                    set((state) => ({
                        places: state.places.map((p) =>
                            p.id === id
                                ? { ...p, ...updates, updatedAt: Date.now() }
                                : p
                        ),
                    }));
                    console.log('📍 [SAVED_PLACES] Updated place:', id);
                },

                removePlace: (id) => {
                    set((state) => ({
                        places: state.places.filter((p) => p.id !== id),
                    }));
                    console.log('📍 [SAVED_PLACES] Removed place:', id);
                },

                getPlaceByType: (type) => {
                    return get().places.find((p) => p.type === type);
                },

                getFavorites: () => {
                    return get().places.filter((p) => p.type === 'favorite');
                },

                setLoading: (loading) => set({ isLoading: loading }),

                clearAll: () => {
                    set(initialState);
                    console.log('🧹 [SAVED_PLACES] Cleared all places');
                },
            }),
            {
                name: 'saved-places-storage',
            }
        ),
        { name: 'saved-places-store' }
    )
);

// Selectors
export const useSavedPlaces = () => useSavedPlacesStore((s) => s.places);
export const useHomePlace = () => useSavedPlacesStore((s) => s.places.find((p) => p.type === 'home'));
export const useWorkPlace = () => useSavedPlacesStore((s) => s.places.find((p) => p.type === 'work'));
export const useFavoritePlaces = () => useSavedPlacesStore((s) => s.places.filter((p) => p.type === 'favorite'));

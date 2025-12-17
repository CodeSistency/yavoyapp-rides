/**
 * Saved Places Types
 */

export type SavedPlaceType = 'home' | 'work' | 'favorite';

export interface SavedPlace {
    id: string;
    type: SavedPlaceType;
    name: string;
    address: string;
    coords: {
        latitude: number;
        longitude: number;
    };
    createdAt: number;
    updatedAt: number;
}

export interface SavedPlacesState {
    places: SavedPlace[];
    isLoading: boolean;
}

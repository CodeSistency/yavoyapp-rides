/**
 * Google Places Search Hook
 *
 * Hook for searching addresses using Google Places Autocomplete API.
 */

import { useState, useCallback, useRef, useEffect } from 'react';

const GOOGLE_PLACES_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

export interface GooglePlaceSuggestion {
    placeId: string;
    description: string;
    mainText: string;
    secondaryText: string;
    geometry?: {
        lat: number;
        lng: number;
    };
}

interface UseGooglePlacesSearchOptions {
    debounceMs?: number;
    minQueryLength?: number;
    userLocation?: { latitude: number; longitude: number } | null;
}

interface UseGooglePlacesSearchReturn {
    query: string;
    setQuery: (query: string) => void;
    suggestions: GooglePlaceSuggestion[];
    isLoading: boolean;
    error: string | null;
    selectSuggestion: (suggestion: GooglePlaceSuggestion) => Promise<GooglePlaceSuggestion>;
    clearSuggestions: () => void;
}

export function useGooglePlacesSearch(
    options: UseGooglePlacesSearchOptions = {}
): UseGooglePlacesSearchReturn {
    const { debounceMs = 300, minQueryLength = 2, userLocation = null } = options;

    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<GooglePlaceSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Fetch suggestions from Google Places API
    const fetchSuggestions = useCallback(
        async (searchQuery: string) => {
            if (!GOOGLE_PLACES_API_KEY) {
                setError('Google Places API key not configured');
                return;
            }

            if (searchQuery.length < minQueryLength) {
                setSuggestions([]);
                return;
            }

            setIsLoading(true);
            setError(null);

            try {
                let url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                    searchQuery
                )}&key=${GOOGLE_PLACES_API_KEY}&language=es&components=country:ve`;

                // Add location bias if available
                if (userLocation) {
                    url += `&location=${userLocation.latitude},${userLocation.longitude}&radius=50000`;
                }

                const response = await fetch(url);
                const data = await response.json();

                if (data.status === 'OK') {
                    const mapped: GooglePlaceSuggestion[] = data.predictions.map((p: any) => ({
                        placeId: p.place_id,
                        description: p.description,
                        mainText: p.structured_formatting?.main_text || p.description,
                        secondaryText: p.structured_formatting?.secondary_text || '',
                    }));
                    setSuggestions(mapped);
                } else if (data.status === 'ZERO_RESULTS') {
                    setSuggestions([]);
                } else {
                    console.warn('[GooglePlaces] API Status:', data.status);
                    setSuggestions([]);
                }
            } catch (err) {
                console.error('[GooglePlaces] Fetch error:', err);
                setError('Error al buscar direcciones');
                setSuggestions([]);
            } finally {
                setIsLoading(false);
            }
        },
        [minQueryLength, userLocation]
    );

    // Debounced search
    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        if (query.length >= minQueryLength) {
            debounceRef.current = setTimeout(() => {
                fetchSuggestions(query);
            }, debounceMs);
        } else {
            setSuggestions([]);
        }

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [query, debounceMs, minQueryLength, fetchSuggestions]);

    // Get place details (coordinates) for selected suggestion
    const selectSuggestion = useCallback(
        async (suggestion: GooglePlaceSuggestion): Promise<GooglePlaceSuggestion> => {
            if (!GOOGLE_PLACES_API_KEY) {
                throw new Error('Google Places API key not configured');
            }

            try {
                const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${suggestion.placeId}&fields=geometry&key=${GOOGLE_PLACES_API_KEY}`;
                const response = await fetch(url);
                const data = await response.json();

                if (data.status === 'OK' && data.result?.geometry?.location) {
                    return {
                        ...suggestion,
                        geometry: {
                            lat: data.result.geometry.location.lat,
                            lng: data.result.geometry.location.lng,
                        },
                    };
                }

                throw new Error('Could not get place coordinates');
            } catch (err) {
                console.error('[GooglePlaces] Details error:', err);
                throw err;
            }
        },
        []
    );

    const clearSuggestions = useCallback(() => {
        setSuggestions([]);
        setQuery('');
    }, []);

    return {
        query,
        setQuery,
        suggestions,
        isLoading,
        error,
        selectSuggestion,
        clearSuggestions,
    };
}

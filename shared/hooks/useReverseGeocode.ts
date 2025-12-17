/**
 * Reverse Geocode Hook
 *
 * Hook for getting address from coordinates.
 */

import { useState, useCallback, useRef } from 'react';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

interface Coordinates {
    latitude: number;
    longitude: number;
}

interface UseReverseGeocodeReturn {
    getAddress: (coords: Coordinates) => Promise<string>;
    isLoading: boolean;
    error: string | null;
    lastAddress: string | null;
}

export function useReverseGeocode(debounceMs: number = 350): UseReverseGeocodeReturn {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastAddress, setLastAddress] = useState<string | null>(null);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastCoordsRef = useRef<string | null>(null);

    const getAddress = useCallback(
        async (coords: Coordinates): Promise<string> => {
            if (!GOOGLE_MAPS_API_KEY) {
                setError('Google Maps API key not configured');
                return `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
            }

            // Skip if same coordinates
            const coordsKey = `${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`;
            if (coordsKey === lastCoordsRef.current) {
                return lastAddress || '';
            }

            // Clear previous timeout
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }

            return new Promise((resolve) => {
                debounceRef.current = setTimeout(async () => {
                    setIsLoading(true);
                    setError(null);
                    lastCoordsRef.current = coordsKey;

                    try {
                        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.latitude},${coords.longitude}&key=${GOOGLE_MAPS_API_KEY}&language=es`;
                        const response = await fetch(url);
                        const data = await response.json();

                        if (data.status === 'OK' && data.results?.length > 0) {
                            // Get the most specific address
                            const address = data.results[0].formatted_address;
                            setLastAddress(address);
                            resolve(address);
                        } else {
                            const fallback = `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
                            setLastAddress(fallback);
                            resolve(fallback);
                        }
                    } catch (err) {
                        console.error('[ReverseGeocode] Error:', err);
                        setError('Error al obtener dirección');
                        const fallback = `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
                        setLastAddress(fallback);
                        resolve(fallback);
                    } finally {
                        setIsLoading(false);
                    }
                }, debounceMs);
            });
        },
        [debounceMs, lastAddress]
    );

    return {
        getAddress,
        isLoading,
        error,
        lastAddress,
    };
}

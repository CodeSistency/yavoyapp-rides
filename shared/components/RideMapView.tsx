/**
 * RideMapView Component
 * 
 * Map component for displaying ride routes, markers, and driver location.
 * Automatically detects Expo Go and shows a placeholder instead.
 */

import React, { useRef, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform, ViewStyle } from 'react-native';
import * as Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/shared/styles';
import { useRideStore } from '@/features/ride';

// Check if running in Expo Go
const isExpoGo = Constants.default.appOwnership === 'expo';

// Debug logging
console.log('🗺️ [MAP] === Map Detection ===');
console.log('🗺️ [MAP] appOwnership:', Constants.default.appOwnership);
console.log('🗺️ [MAP] isExpoGo:', isExpoGo);
console.log('🗺️ [MAP] Platform:', Platform.OS);

// Conditionally import MapView only if not Expo Go
let MapView: any = null;
let Marker: any = null;
let Polyline: any = null;
let PROVIDER_GOOGLE: any = null;

if (!isExpoGo) {
    try {
        const Maps = require('react-native-maps');
        MapView = Maps.default;
        Marker = Maps.Marker;
        Polyline = Maps.Polyline;
        PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
        console.log('🗺️ [MAP] react-native-maps loaded successfully');
        console.log('🗺️ [MAP] MapView available:', !!MapView);
    } catch (e) {
        console.log('🗺️ [MAP] react-native-maps not available:', e);
    }
} else {
    console.log('🗺️ [MAP] Running in Expo Go - will show placeholder');
}

// Decode Google Maps encoded polyline
function decodePolyline(encoded: string): { latitude: number; longitude: number }[] {
    const points: { latitude: number; longitude: number }[] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
        let shift = 0;
        let result = 0;
        let byte;

        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const dlat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += dlat;

        shift = 0;
        result = 0;

        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);

        const dlng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += dlng;

        points.push({
            latitude: lat / 1e5,
            longitude: lng / 1e5,
        });
    }

    return points;
}

interface RideMapViewProps {
    showsUserLocation?: boolean;
    showRoute?: boolean;
    onMapReady?: () => void;
}

interface Region {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
}

const DEFAULT_REGION: Region = {
    latitude: 10.1893,
    longitude: -64.6943,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
};

/**
 * Placeholder component for Expo Go
 */
function MapPlaceholder() {
    const origin = useRideStore((s) => s.origin);
    const destination = useRideStore((s) => s.destination);
    const status = useRideStore((s) => s.status);

    return (
        <View style={styles.placeholderContainer}>
            <View style={styles.placeholderContent}>
                <Ionicons name="map" size={64} color={colors.primary} />
                <Text style={styles.placeholderTitle}>Mapa</Text>
                <Text style={styles.placeholderSubtitle}>
                    {isExpoGo ? 'Usa un development build para ver el mapa real' : 'Cargando mapa...'}
                </Text>

                {/* Show origin/destination info */}
                {origin && (
                    <View style={styles.infoRow}>
                        <Ionicons name="radio-button-on" size={16} color={colors.markerPickup} />
                        <Text style={styles.infoText} numberOfLines={1}>{origin.text}</Text>
                    </View>
                )}
                {destination && (
                    <View style={styles.infoRow}>
                        <Ionicons name="location" size={16} color={colors.markerDestination} />
                        <Text style={styles.infoText} numberOfLines={1}>{destination.text}</Text>
                    </View>
                )}

                <Text style={styles.statusText}>Estado: {status}</Text>
            </View>
        </View>
    );
}

export function RideMapView({
    showsUserLocation = true,
    showRoute = true,
    onMapReady,
}: RideMapViewProps) {
    const mapRef = useRef<any>(null);
    const [mapError, setMapError] = useState<Error | null>(null);
    const containerRef = useRef<View>(null);
    const renderCountRef = useRef(0);
    renderCountRef.current += 1;

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:149',message:'RideMapView render start',data:{renderCount:renderCountRef.current,hasMapView:!!MapView,isExpoGo,platform:Platform.OS,provider:Platform.OS==='android'?PROVIDER_GOOGLE:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
    // Store selectors
    const origin = useRideStore((s) => s.origin);
    const destination = useRideStore((s) => s.destination);
    const driverLocation = useRideStore((s) => s.driverLocation);
    const routeToPickup = useRideStore((s) => s.routeToPickup);
    const routeToDestination = useRideStore((s) => s.routeToDestination);
    const status = useRideStore((s) => s.status);

    // Decode routes
    const pickupRouteCoords = useMemo(() => {
        if (!routeToPickup?.geometry) return [];
        return decodePolyline(routeToPickup.geometry);
    }, [routeToPickup?.geometry]);

    const destinationRouteCoords = useMemo(() => {
        if (!routeToDestination?.geometry) return [];
        return decodePolyline(routeToDestination.geometry);
    }, [routeToDestination?.geometry]);

    // Determine which route to show based on status
    const activeRouteCoords = useMemo(() => {
        const isInTrip = ['trip_started', 'in_transit', 'arrived_destination'].includes(status);
        return isInTrip ? destinationRouteCoords : pickupRouteCoords;
    }, [status, pickupRouteCoords, destinationRouteCoords]);

    // Track container mount state
    useEffect(() => {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:180',message:'Container mount effect',data:{hasContainerRef:!!containerRef.current,hasMapRef:!!mapRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
        // #endregion
        return () => {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:185',message:'Container unmount',data:{renderCount:renderCountRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
            // #endregion
        };
    }, []);

    // Fit map to show all markers
    useEffect(() => {
        if (!mapRef.current) return;

        const markers: { latitude: number; longitude: number }[] = [];

        if (origin) {
            markers.push(origin.coords);
        }
        if (destination) {
            markers.push(destination.coords);
        }
        if (driverLocation) {
            markers.push(driverLocation);
        }

        if (markers.length >= 2) {
            mapRef.current.fitToCoordinates(markers, {
                edgePadding: { top: 100, right: 50, bottom: 200, left: 50 },
                animated: true,
            });
        } else if (markers.length === 1) {
            mapRef.current.animateToRegion({
                ...markers[0],
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            });
        }
    }, [origin, destination, driverLocation]);

    console.log('🗺️ [MAP] RideMapView render - isExpoGo:', isExpoGo, 'MapView available:', !!MapView);

    // Handle map errors gracefully
    const handleMapError = (error: any) => {
        console.error('🗺️ [MAP] Map error:', error);
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:212',message:'Map error caught',data:{error:error?.message||String(error),stack:error?.stack},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        setMapError(error);
    };

    // NOW we can do conditional returns after all hooks are called
    if (isExpoGo || !MapView || mapError) {
        // #region agent log
        fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:218',message:'Returning placeholder',data:{isExpoGo,hasMapView:!!MapView,hasError:!!mapError},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        if (mapError) {
            console.log('🗺️ [MAP] Map error detected, showing placeholder');
        } else {
            console.log('🗺️ [MAP] Showing placeholder');
        }
        return <MapPlaceholder />;
    }

    console.log('🗺️ [MAP] Showing real map');

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:227',message:'Rendering MapView',data:{renderCount:renderCountRef.current,provider:Platform.OS==='android'?PROVIDER_GOOGLE:undefined,hasProvider:!!PROVIDER_GOOGLE,containerStyle:'flex:1',mapStyle:'absoluteFillObject'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    return (
        <View ref={containerRef} style={styles.container} onLayout={(e) => {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:230',message:'Container layout',data:{width:e.nativeEvent.layout.width,height:e.nativeEvent.layout.height,x:e.nativeEvent.layout.x,y:e.nativeEvent.layout.y},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
            // #endregion
        }}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={origin ? { ...origin.coords, latitudeDelta: 0.02, longitudeDelta: 0.02 } : DEFAULT_REGION}
                showsUserLocation={showsUserLocation}
                showsMyLocationButton={false}
                showsCompass={false}
                onMapReady={() => {
                    console.log('🗺️ [MAP] Map ready');
                    // #region agent log
                    fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'RideMapView.tsx:239',message:'Map ready callback',data:{hasMapRef:!!mapRef.current},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
                    // #endregion
                    onMapReady?.();
                }}
            >
                {/* Origin Marker */}
                {origin && (
                    <Marker
                        coordinate={origin.coords}
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.originMarker}>
                            <Ionicons name="ellipse" size={16} color={colors.markerPickup} />
                        </View>
                    </Marker>
                )}

                {/* Destination Marker */}
                {destination && (
                    <Marker
                        coordinate={destination.coords}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.destinationMarker}>
                            <Ionicons name="location" size={32} color={colors.markerDestination} />
                        </View>
                    </Marker>
                )}

                {/* Driver Marker */}
                {driverLocation && (
                    <Marker
                        coordinate={driverLocation}
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.driverMarker}>
                            <Ionicons name="car" size={24} color={colors.white} />
                        </View>
                    </Marker>
                )}

                {/* Route Polyline */}
                {showRoute && activeRouteCoords.length > 0 && (
                    <Polyline
                        coordinates={activeRouteCoords}
                        strokeColor={colors.routeActive}
                        strokeWidth={4}
                        lineDashPattern={[0]}
                    />
                )}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    // Placeholder styles
    placeholderContainer: {
        flex: 1,
        backgroundColor: colors.surfaceSecondary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderContent: {
        alignItems: 'center',
        padding: spacing[6],
    },
    placeholderTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        marginTop: spacing[4],
    },
    placeholderSubtitle: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing[2],
        textAlign: 'center',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing[3],
        paddingHorizontal: spacing[4],
    },
    infoText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginLeft: spacing[2],
        flex: 1,
    },
    statusText: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: spacing[4],
        fontStyle: 'italic',
    },
    // Marker styles
    originMarker: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    destinationMarker: {
        alignItems: 'center',
    },
    driverMarker: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
});

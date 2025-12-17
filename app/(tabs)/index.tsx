/**
 * Home Screen
 * 
 * Main customer home screen with map and ride flow.
 */

import React, { useEffect, useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
import { SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { LocationPicker, RideMapView } from '@/shared/components';
import { useRideStore, useRideStatus, useRideBootstrap } from '@/features/ride';
import { useAuthStore } from '@/features/auth';


export default function HomeScreen() {
    const status = useRideStatus();
    const user = useAuthStore((s) => s.user);
    const origin = useRideStore((s) => s.origin);
    const destination = useRideStore((s) => s.destination);
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const setOrigin = useRideStore((s) => s.setOrigin);
    const setStatus = useRideStore((s) => s.setStatus);

    // Bootstrap: Prefetch ride data (vehicle types, payment methods) early
    useRideBootstrap();

    // Map center for LocationPicker
    const [mapCenter, setMapCenter] = useState<{ latitude: number; longitude: number } | null>(null);



    // Show appropriate sheet based on ride status
    // NOTE: confirming_origin does NOT show a sheet - it uses LocationPicker overlay
    useEffect(() => {
        const showSheetForStatus = async () => {
            // First, hide all sheets to prevent duplicates
            await SheetManager.hideAll();

            // Then show the appropriate sheet
            switch (status) {
                case 'idle':
                    // Show persistent home sheet when idle
                    SheetManager.show('home-sheet');
                    break;
                case 'selecting_destination':
                    SheetManager.show('select-destination');
                    break;
                // confirming_origin uses LocationPicker overlay, not a sheet
                case 'confirming_origin':
                    // Don't show any sheet - using LocationPicker overlay
                    break;
                case 'selecting_vehicle':
                    SheetManager.show('select-vehicle');
                    break;
                case 'selecting_payment':
                    SheetManager.show('payment-method');
                    break;
                case 'searching_driver':
                    SheetManager.show('searching-driver');
                    break;
                case 'driver_assigned':
                    SheetManager.show('driver-assigned');
                    break;
                case 'driver_coming':
                    SheetManager.show('driver-coming');
                    break;
                case 'driver_arrived':
                    SheetManager.show('driver-arrived');
                    break;
                case 'trip_started':
                case 'in_transit':
                    SheetManager.show('in-transit');
                    break;
                case 'arrived_destination':
                    SheetManager.show('arrived-destination');
                    break;
                case 'rating':
                    SheetManager.show('rating');
                    break;
                case 'completed':
                    // Show home sheet again after ride completes
                    SheetManager.show('home-sheet');
                    break;
                default:
                    break;
            }
        };

        showSheetForStatus();
    }, [status]);

    const handleStartRide = useCallback(() => {
        useRideStore.getState().setStatus('selecting_destination');
        SheetManager.show('select-destination');
    }, []);

    const handleOpenMenu = useCallback(() => {
        // TODO: Implement drawer or side menu
        console.log('Menu pressed');
    }, []);

    // LocationPicker handlers
    const handleConfirmOrigin = useCallback((location: { text: string; coords: { latitude: number; longitude: number } }) => {
        setOrigin(location);
        setStatus('selecting_vehicle');
        SheetManager.show('select-vehicle');
    }, [setOrigin, setStatus]);

    const handleCancelOriginPicker = useCallback(() => {
        setStatus('idle');
    }, [setStatus]);

    const handleMapCenterChanged = useCallback((coords: { latitude: number; longitude: number }) => {
        setMapCenter(coords);
    }, []);

    // Show LocationPicker for confirming_origin
    const showLocationPicker = status === 'confirming_origin';

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Map View */}
                <View style={styles.mapContainer} onLayout={(e) => {
                    // #region agent log
                    fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'index.tsx:121', message: 'mapContainer layout', data: { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height, x: e.nativeEvent.layout.x, y: e.nativeEvent.layout.y, style: 'absoluteFillObject' }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'B' }) }).catch(() => { });
                    // #endregion
                }}>
                    <RideMapView
                        showsUserLocation={true}
                        showRoute={true}
                        onMapReady={() => {
                            console.log('🗺️ [MAP] Map is ready');
                            // #region agent log
                            fetch('http://127.0.0.1:7243/ingest/fd86161c-62e7-4bde-b972-697f31c488ff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'index.tsx:125', message: 'Map ready from HomeScreen', data: {}, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'E' }) }).catch(() => { });
                            // #endregion
                        }}
                    />
                </View>

                {/* LocationPicker Overlay - for confirming_origin */}
                {showLocationPicker && (
                    <LocationPicker
                        title="Confirma el lugar de recogida"
                        confirmButtonText="Sí, estoy aquí"
                        initialAddress={origin?.text}
                        initialCoords={origin?.coords}
                        onConfirm={handleConfirmOrigin}
                        onCancel={handleCancelOriginPicker}
                        onMapCenterChanged={handleMapCenterChanged}
                        mapCenter={mapCenter}
                    />
                )}

                {/* Top Bar - Hide when LocationPicker is showing */}
                {!showLocationPicker && (
                    <View style={styles.topBar}>
                        <TouchableOpacity style={styles.menuButton} onPress={handleOpenMenu}>
                            <Ionicons name="menu" size={24} color={colors.text} />
                        </TouchableOpacity>

                        <View style={styles.greeting}>
                            <Text style={styles.greetingText}>
                                Hola, {user?.name?.split(' ')[0] || 'Usuario'}
                            </Text>
                        </View>
                    </View>
                )}

                {/* HomeSheet is now shown via SheetManager, no static bottomCard needed */}


                {/* Active Ride Mini Card - Show when ride is in progress (not for origin confirm) */}
                {status !== 'idle' && status !== 'completed' && status !== 'rating' && status !== 'confirming_origin' && status !== 'selecting_destination' && (
                    <View style={styles.activeRideCard}>
                        <View style={styles.activeRideStatus}>
                            <View style={styles.statusDot} />
                            <Text style={styles.activeRideStatusText}>
                                {status === 'searching_driver' && 'Buscando conductor...'}
                                {status === 'driver_assigned' && 'Conductor asignado'}
                                {status === 'driver_coming' && 'Conductor en camino'}
                                {status === 'driver_arrived' && '¡El conductor llegó!'}
                                {(status === 'trip_started' || status === 'in_transit') && 'En viaje'}
                                {status === 'arrived_destination' && '¡Has llegado!'}
                            </Text>
                        </View>
                        {assignedDriver && (
                            <Text style={styles.activeRideDriver}>
                                {assignedDriver.name} • {assignedDriver.vehicle?.plate}
                            </Text>
                        )}
                        {destination && (
                            <Text style={styles.activeRideDestination} numberOfLines={1}>
                                → {destination.text}
                            </Text>
                        )}
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    container: {
        flex: 1,
    },
    mapContainer: {
        ...StyleSheet.absoluteFillObject,
    },
    mapPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
    },
    mapPlaceholderText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textMuted,
        marginTop: spacing[4],
    },
    mapPlaceholderSubtext: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing[2],
        textAlign: 'center',
        paddingHorizontal: spacing[8],
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing[4],
        paddingTop: spacing[2],
    },
    menuButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...shadows.md,
    },
    greeting: {
        flex: 1,
        marginLeft: spacing[3],
        backgroundColor: colors.white,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[4],
        ...shadows.md,
    },
    greetingText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.text,
    },
    bottomCard: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderTopLeftRadius: borderRadius['2xl'],
        borderTopRightRadius: borderRadius['2xl'],
        padding: spacing[5],
        paddingBottom: spacing[8],
        ...shadows.xl,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[4],
    },
    searchButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[4],
    },
    searchButtonText: {
        flex: 1,
        fontSize: 16,
        color: colors.textMuted,
        marginLeft: spacing[3],
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickAction: {
        flex: 1,
        alignItems: 'center',
        padding: spacing[2],
    },
    quickActionIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[2],
    },
    quickActionText: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    activeRideCard: {
        position: 'absolute',
        bottom: spacing[4],
        left: spacing[4],
        right: spacing[4],
        backgroundColor: colors.white,
        borderRadius: borderRadius.xl,
        padding: spacing[4],
        ...shadows.lg,
    },
    activeRideStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing[2],
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.success,
        marginRight: spacing[2],
    },
    activeRideStatusText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    activeRideDriver: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing[1],
    },
    activeRideDestination: {
        fontSize: 14,
        color: colors.primary,
        fontWeight: '500',
    },
});

/**
 * SearchingDriverSheet
 * 
 * Displayed while searching for a driver.
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/shared/styles';
import { hapticWarning, hapticLight, hapticSuccess } from '@/shared/utils/haptics';
import { useRideStore } from '../store';
import { useRide } from '../hooks';

export default function SearchingDriverSheet(props: SheetProps<'searching-driver'>) {
    const status = useRideStore((s) => s.status);
    const estimatedFare = useRideStore((s) => s.estimatedFare);
    const selectedTier = useRideStore((s) => s.selectedTier);
    const noDriversAvailable = useRideStore((s) => s.noDriversAvailable);
    const { createRide, cancelRide, isCreatingRide } = useRide();

    // Create ride when sheet opens
    useEffect(() => {
        if (status === 'searching_driver' && !isCreatingRide) {
            createRide();
        }
    }, []);

    // Transition to next sheet when driver is assigned
    useEffect(() => {
        if (status === 'driver_assigned') {
            hapticSuccess();
            SheetManager.hide('searching-driver');
            SheetManager.show('driver-assigned');
        }
    }, [status]);

    // Haptic feedback when no drivers available
    useEffect(() => {
        if (noDriversAvailable) {
            hapticWarning();
        }
    }, [noDriversAvailable]);

    const handleCancel = useCallback(() => {
        hapticLight();
        cancelRide('Cancelado por el usuario');
        SheetManager.hide('searching-driver');
    }, [cancelRide]);

    const handleRetry = useCallback(() => {
        hapticLight();
        // Clear no drivers flag and retry
        useRideStore.getState().setNoDriversAvailable(false);
        createRide();
    }, [createRide]);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled={false}
            closable={false}
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                {noDriversAvailable ? (
                    // No drivers available UI
                    <>
                        <View style={styles.noDriversIconContainer}>
                            <Ionicons name="car-outline" size={48} color={colors.warning} />
                            <View style={styles.noDriversBadge}>
                                <Ionicons name="close" size={16} color={colors.white} />
                            </View>
                        </View>

                        <Text style={styles.title}>No hay conductores disponibles</Text>
                        <Text style={styles.subtitleNoDrivers}>
                            En este momento no hay conductores cerca. Por favor intenta de nuevo en unos minutos.
                        </Text>

                        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                            <Ionicons name="refresh" size={20} color={colors.white} />
                            <Text style={styles.retryButtonText}>Intentar de nuevo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                            <Text style={styles.cancelButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    // Searching UI
                    <>
                        <View style={styles.animationContainer}>
                            <ActivityIndicator size="large" color={colors.primary} />
                            <View style={styles.pulsingCircle} />
                        </View>

                        <Text style={styles.title}>Buscando conductor</Text>
                        <Text style={styles.subtitle}>
                            {selectedTier?.name || 'YaVoy'} • ${estimatedFare?.toFixed(2) || '0.00'}
                        </Text>

                        <View style={styles.infoContainer}>
                            <View style={styles.infoItem}>
                                <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
                                <Text style={styles.infoText}>Tiempo estimado: {selectedTier?.estimatedTime || 5} min</Text>
                            </View>
                            <View style={styles.infoItem}>
                                <Ionicons name="car-outline" size={20} color={colors.textSecondary} />
                                <Text style={styles.infoText}>Buscando el conductor más cercano</Text>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                            <Text style={styles.cancelButtonText}>Cancelar búsqueda</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </ActionSheet>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.background,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
    },
    indicator: {
        backgroundColor: colors.border,
        width: 40,
    },
    content: {
        padding: spacing[4],
        alignItems: 'center',
        paddingVertical: spacing[8],
    },
    animationContainer: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[6],
    },
    pulsingCircle: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.primaryMuted,
        opacity: 0.3,
    },
    noDriversIconContainer: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[6],
        position: 'relative',
    },
    noDriversBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.error,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[2],
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        marginBottom: spacing[6],
    },
    subtitleNoDrivers: {
        fontSize: 16,
        color: colors.textSecondary,
        marginBottom: spacing[6],
        textAlign: 'center',
        paddingHorizontal: spacing[4],
    },
    infoContainer: {
        width: '100%',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[6],
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing[2],
    },
    infoText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginLeft: spacing[2],
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primary,
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[6],
        borderRadius: borderRadius.lg,
        marginBottom: spacing[3],
    },
    retryButtonText: {
        fontSize: 16,
        color: colors.white,
        fontWeight: '600',
        marginLeft: spacing[2],
    },
    cancelButton: {
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[6],
    },
    cancelButtonText: {
        fontSize: 16,
        color: colors.error,
        fontWeight: '500',
    },
});


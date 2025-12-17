/**
 * InTransitSheet
 * 
 * Shown during the trip.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/shared/styles';
import { useRideStore } from '../store';

export default function InTransitSheet(props: SheetProps<'in-transit'>) {
    const status = useRideStore((s) => s.status);
    const destination = useRideStore((s) => s.destination);
    const tripProgress = useRideStore((s) => s.tripProgress);
    const tripRemainingTime = useRideStore((s) => s.tripRemainingTime);
    const tripRemainingDistance = useRideStore((s) => s.tripRemainingDistance);
    const currentFare = useRideStore((s) => s.currentFare);
    const estimatedFare = useRideStore((s) => s.estimatedFare);
    const assignedDriver = useRideStore((s) => s.assignedDriver);

    // Transition when arrived at destination
    useEffect(() => {
        if (status === 'arrived_destination') {
            SheetManager.hide('in-transit');
            SheetManager.show('arrived-destination');
        }
    }, [status]);

    const formatDistance = (meters: number | null) => {
        if (!meters) return '--';
        if (meters < 1000) return `${Math.round(meters)} m`;
        return `${(meters / 1000).toFixed(1)} km`;
    };

    const formatTime = (seconds: number | null) => {
        if (!seconds) return '--';
        const mins = Math.floor(seconds / 60);
        return `${mins} min`;
    };

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.statusBadge}>
                        <View style={styles.liveIndicator} />
                        <Text style={styles.statusText}>En viaje</Text>
                    </View>
                </View>

                {/* Destination */}
                <View style={styles.destinationCard}>
                    <Ionicons name="navigate" size={20} color={colors.markerDestination} />
                    <View style={styles.destinationInfo}>
                        <Text style={styles.destinationLabel}>Destino</Text>
                        <Text style={styles.destinationText} numberOfLines={1}>
                            {destination?.text || 'Destino'}
                        </Text>
                    </View>
                </View>

                {/* Progress */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${tripProgress}%` }]} />
                    </View>
                </View>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Ionicons name="time-outline" size={20} color={colors.primary} />
                        <Text style={styles.statValue}>{formatTime(tripRemainingTime)}</Text>
                        <Text style={styles.statLabel}>Restante</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="speedometer-outline" size={20} color={colors.primary} />
                        <Text style={styles.statValue}>{formatDistance(tripRemainingDistance)}</Text>
                        <Text style={styles.statLabel}>Distancia</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Ionicons name="cash-outline" size={20} color={colors.primary} />
                        <Text style={styles.statValue}>
                            ${(currentFare || estimatedFare || 0).toFixed(2)}
                        </Text>
                        <Text style={styles.statLabel}>Tarifa</Text>
                    </View>
                </View>

                {/* Driver info mini */}
                <View style={styles.driverMiniCard}>
                    <View style={styles.driverAvatar}>
                        <Ionicons name="person" size={18} color={colors.textSecondary} />
                    </View>
                    <Text style={styles.driverName}>{assignedDriver?.name || 'Conductor'}</Text>
                    <Text style={styles.vehiclePlate}>{assignedDriver?.vehicle?.plate}</Text>
                </View>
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
    },
    header: {
        alignItems: 'center',
        marginBottom: spacing[4],
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.successLight,
        paddingHorizontal: spacing[4],
        paddingVertical: spacing[2],
        borderRadius: borderRadius.full,
    },
    liveIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.success,
        marginRight: spacing[2],
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.success,
    },
    destinationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[4],
    },
    destinationInfo: {
        flex: 1,
        marginLeft: spacing[3],
    },
    destinationLabel: {
        fontSize: 12,
        color: colors.textMuted,
        textTransform: 'uppercase',
    },
    destinationText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.text,
        marginTop: 2,
    },
    progressContainer: {
        marginBottom: spacing[4],
    },
    progressBar: {
        height: 6,
        backgroundColor: colors.borderLight,
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
        borderRadius: 3,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[4],
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginTop: spacing[1],
    },
    statLabel: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: colors.border,
    },
    driverMiniCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing[3],
    },
    driverAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.surfaceSecondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[2],
    },
    driverName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
    },
    vehiclePlate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
    },
});

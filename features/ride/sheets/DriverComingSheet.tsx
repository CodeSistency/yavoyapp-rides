/**
 * DriverComingSheet
 * 
 * Shown while driver is on the way to pickup.
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/shared/styles';
import { useRideStore } from '../store';
import { useRide } from '../hooks';

export default function DriverComingSheet(props: SheetProps<'driver-coming'>) {
    const status = useRideStore((s) => s.status);
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const driverNavigationState = useRideStore((s) => s.driverNavigationState);
    const { cancelRide } = useRide();

    // Transition when driver arrives
    useEffect(() => {
        if (status === 'driver_arrived') {
            SheetManager.hide('driver-coming');
            SheetManager.show('driver-arrived');
        }
    }, [status]);

    const handleCallDriver = useCallback(() => {
        console.log('Call driver:', assignedDriver?.phone);
    }, [assignedDriver?.phone]);

    const handleCancel = useCallback(() => {
        cancelRide('Cancelado por el usuario');
        SheetManager.hide('driver-coming');
    }, [cancelRide]);

    const formatTime = (seconds: number) => {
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
                        <Ionicons name="car" size={16} color={colors.primary} />
                        <Text style={styles.statusText}>Conductor en camino</Text>
                    </View>
                </View>

                <View style={styles.etaContainer}>
                    <Text style={styles.etaTime}>
                        {formatTime(driverNavigationState?.remainingTime || assignedDriver?.estimatedArrival || 300)}
                    </Text>
                    <Text style={styles.etaLabel}>Tiempo de llegada</Text>
                </View>

                <View style={styles.driverCard}>
                    <View style={styles.driverAvatar}>
                        <Ionicons name="person" size={24} color={colors.textSecondary} />
                    </View>
                    <View style={styles.driverInfo}>
                        <Text style={styles.driverName}>{assignedDriver?.name || 'Conductor'}</Text>
                        <Text style={styles.vehicleInfo}>
                            {assignedDriver?.vehicle?.plate} • {assignedDriver?.vehicle?.color}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
                        <Ionicons name="call" size={20} color={colors.white} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                    <Text style={styles.cancelButtonText}>Cancelar viaje</Text>
                </TouchableOpacity>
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
        backgroundColor: colors.primaryMuted,
        paddingHorizontal: spacing[4],
        paddingVertical: spacing[2],
        borderRadius: borderRadius.full,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
        marginLeft: spacing[2],
    },
    etaContainer: {
        alignItems: 'center',
        marginBottom: spacing[4],
    },
    etaTime: {
        fontSize: 48,
        fontWeight: '700',
        color: colors.text,
    },
    etaLabel: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: spacing[1],
    },
    driverCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[4],
    },
    driverAvatar: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    vehicleInfo: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 2,
    },
    callButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButton: {
        alignItems: 'center',
        paddingVertical: spacing[3],
    },
    cancelButtonText: {
        fontSize: 16,
        color: colors.error,
        fontWeight: '500',
    },
});

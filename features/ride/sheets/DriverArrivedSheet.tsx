/**
 * DriverArrivedSheet
 * 
 * Shown when driver has arrived at pickup.
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRideStore } from '../store';

export default function DriverArrivedSheet(props: SheetProps<'driver-arrived'>) {
    const status = useRideStore((s) => s.status);
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const origin = useRideStore((s) => s.origin);

    // Vibrate on arrival
    useEffect(() => {
        Vibration.vibrate([0, 500, 200, 500]);
    }, []);

    // Transition when trip starts
    useEffect(() => {
        if (status === 'trip_started' || status === 'in_transit') {
            SheetManager.hide('driver-arrived');
            SheetManager.show('in-transit');
        }
    }, [status]);

    const handleCallDriver = useCallback(() => {
        console.log('Call driver:', assignedDriver?.phone);
    }, [assignedDriver?.phone]);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.arrivedBanner}>
                    <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                    <Text style={styles.arrivedText}>¡Tu conductor ha llegado!</Text>
                </View>

                <View style={styles.driverCard}>
                    <View style={styles.driverAvatar}>
                        <Ionicons name="person" size={28} color={colors.textSecondary} />
                    </View>
                    <View style={styles.driverInfo}>
                        <Text style={styles.driverName}>{assignedDriver?.name || 'Conductor'}</Text>
                        <Text style={styles.vehiclePlate}>
                            {assignedDriver?.vehicle?.plate}
                        </Text>
                        <Text style={styles.vehicleDetails}>
                            {assignedDriver?.vehicle?.make} {assignedDriver?.vehicle?.model} • {assignedDriver?.vehicle?.color}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
                        <Ionicons name="call" size={22} color={colors.white} />
                    </TouchableOpacity>
                </View>

                <View style={styles.locationCard}>
                    <Ionicons name="location" size={20} color={colors.markerPickup} />
                    <Text style={styles.locationText} numberOfLines={2}>
                        {origin?.text || 'Punto de recogida'}
                    </Text>
                </View>

                <View style={styles.tipCard}>
                    <Ionicons name="information-circle-outline" size={20} color={colors.info} />
                    <Text style={styles.tipText}>
                        Dirígete al punto de encuentro. El conductor te espera.
                    </Text>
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
    arrivedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.successLight,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[4],
        marginBottom: spacing[4],
    },
    arrivedText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.success,
        marginLeft: spacing[2],
    },
    driverCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
    },
    driverAvatar: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.full,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
        ...shadows.sm,
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.text,
    },
    vehiclePlate: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.primary,
        marginTop: 2,
    },
    vehicleDetails: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 2,
    },
    callButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
    },
    locationText: {
        flex: 1,
        fontSize: 15,
        color: colors.text,
        marginLeft: spacing[3],
    },
    tipCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.infoLight,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
    },
    tipText: {
        flex: 1,
        fontSize: 14,
        color: colors.info,
        marginLeft: spacing[2],
    },
});

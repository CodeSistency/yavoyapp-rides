/**
 * DriverAssignedSheet
 * 
 * Shown when a driver has been assigned.
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRideStore } from '../store';

export default function DriverAssignedSheet(props: SheetProps<'driver-assigned'>) {
    const status = useRideStore((s) => s.status);
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const estimatedFare = useRideStore((s) => s.estimatedFare);

    // Transition to next sheet when driver starts coming
    useEffect(() => {
        if (status === 'driver_coming') {
            SheetManager.hide('driver-assigned');
            SheetManager.show('driver-coming');
        }
    }, [status]);

    const handleCallDriver = useCallback(() => {
        // TODO: Implement call driver
        console.log('Call driver:', assignedDriver?.phone);
    }, [assignedDriver?.phone]);

    const handleChatDriver = useCallback(() => {
        // TODO: Navigate to chat
        console.log('Chat with driver');
    }, []);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.driverCard}>
                    <View style={styles.driverAvatar}>
                        {assignedDriver?.photoUrl ? (
                            <Image source={{ uri: assignedDriver.photoUrl }} style={styles.avatarImage} />
                        ) : (
                            <Ionicons name="person" size={32} color={colors.textSecondary} />
                        )}
                    </View>

                    <View style={styles.driverInfo}>
                        <Text style={styles.driverName}>{assignedDriver?.name || 'Conductor'}</Text>
                        <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={14} color={colors.warning} />
                            <Text style={styles.ratingText}>
                                {assignedDriver?.rating?.toFixed(1) || '4.8'}
                            </Text>
                            <Text style={styles.tripsText}>
                                • {assignedDriver?.totalTrips || 500}+ viajes
                            </Text>
                        </View>
                    </View>

                    <View style={styles.driverActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleChatDriver}>
                            <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton} onPress={handleCallDriver}>
                            <Ionicons name="call-outline" size={20} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.vehicleCard}>
                    <View style={styles.vehicleInfo}>
                        <Text style={styles.vehiclePlate}>
                            {assignedDriver?.vehicle?.plate || 'ABC-123'}
                        </Text>
                        <Text style={styles.vehicleModel}>
                            {assignedDriver?.vehicle?.make} {assignedDriver?.vehicle?.model}
                        </Text>
                        <Text style={styles.vehicleColor}>
                            Color: {assignedDriver?.vehicle?.color || 'Blanco'}
                        </Text>
                    </View>
                    <View style={styles.vehicleIcon}>
                        <Ionicons name="car" size={40} color={colors.primary} />
                    </View>
                </View>

                <View style={styles.etaCard}>
                    <Ionicons name="time-outline" size={20} color={colors.primary} />
                    <Text style={styles.etaText}>
                        El conductor llegará en {assignedDriver?.estimatedArrival || 5} min
                    </Text>
                </View>

                <View style={styles.fareContainer}>
                    <Text style={styles.fareLabel}>Tarifa estimada</Text>
                    <Text style={styles.fareAmount}>${estimatedFare?.toFixed(2) || '0.00'}</Text>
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
    driverCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing[4],
    },
    driverAvatar: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.full,
        backgroundColor: colors.surfaceSecondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
        marginLeft: 4,
    },
    tripsText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginLeft: 4,
    },
    driverActions: {
        flexDirection: 'row',
    },
    actionButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: spacing[2],
    },
    vehicleCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
    },
    vehicleInfo: {
        flex: 1,
    },
    vehiclePlate: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    vehicleModel: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 2,
    },
    vehicleColor: {
        fontSize: 13,
        color: colors.textMuted,
        marginTop: 2,
    },
    vehicleIcon: {
        width: 64,
        height: 64,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
    },
    etaCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primaryMuted,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
    },
    etaText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.primary,
        marginLeft: spacing[2],
    },
    fareContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing[4],
    },
    fareLabel: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    fareAmount: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
    },
});

/**
 * ConfirmOriginSheet
 * 
 * Second step - confirming/adjusting pickup location.
 */

import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRideStore } from '../store';

export default function ConfirmOriginSheet(props: SheetProps<'confirm-origin'>) {
    const origin = useRideStore((s) => s.origin);
    const destination = useRideStore((s) => s.destination);
    const setStatus = useRideStore((s) => s.setStatus);

    const handleConfirm = useCallback(() => {
        setStatus('selecting_vehicle');
        SheetManager.hide('confirm-origin');
        SheetManager.show('select-vehicle');
    }, [setStatus]);

    const handleChangeOrigin = useCallback(() => {
        // TODO: Open origin selection
        console.log('Change origin');
    }, []);

    const handleBack = useCallback(() => {
        setStatus('selecting_destination');
        SheetManager.hide('confirm-origin');
        SheetManager.show('select-destination');
    }, [setStatus]);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Confirmar ubicación</Text>
                </View>

                {/* Origin */}
                <TouchableOpacity style={styles.locationCard} onPress={handleChangeOrigin}>
                    <View style={[styles.locationDot, { backgroundColor: colors.markerPickup }]} />
                    <View style={styles.locationInfo}>
                        <Text style={styles.locationLabel}>Punto de recogida</Text>
                        <Text style={styles.locationText} numberOfLines={2}>
                            {origin?.text || 'Ubicación actual'}
                        </Text>
                    </View>
                    <Ionicons name="pencil" size={20} color={colors.textMuted} />
                </TouchableOpacity>

                {/* Destination */}
                <View style={styles.locationCard}>
                    <View style={[styles.locationDot, { backgroundColor: colors.markerDestination }]} />
                    <View style={styles.locationInfo}>
                        <Text style={styles.locationLabel}>Destino</Text>
                        <Text style={styles.locationText} numberOfLines={2}>
                            {destination?.text || 'No seleccionado'}
                        </Text>
                    </View>
                </View>

                {/* Confirm Button */}
                <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                    <Text style={styles.confirmButtonText}>Confirmar recogida</Text>
                    <Ionicons name="arrow-forward" size={20} color={colors.white} />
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
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing[4],
    },
    backButton: {
        padding: spacing[2],
        marginRight: spacing[2],
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
        ...shadows.sm,
    },
    locationDot: {
        width: 12,
        height: 12,
        borderRadius: borderRadius.full,
        marginRight: spacing[3],
    },
    locationInfo: {
        flex: 1,
    },
    locationLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: colors.textMuted,
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    locationText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.text,
    },
    confirmButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[4],
        paddingHorizontal: spacing[6],
        marginTop: spacing[4],
        ...shadows.md,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
        marginRight: spacing[2],
    },
});

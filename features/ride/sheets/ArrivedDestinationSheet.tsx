/**
 * ArrivedDestinationSheet
 * 
 * Shown when arrived at destination.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Vibration } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '@/shared/styles';
import { useRideStore } from '../store';

export default function ArrivedDestinationSheet(props: SheetProps<'arrived-destination'>) {
    const status = useRideStore((s) => s.status);
    const destination = useRideStore((s) => s.destination);
    const finalFare = useRideStore((s) => s.finalFare);
    const estimatedFare = useRideStore((s) => s.estimatedFare);

    // Vibrate on arrival
    useEffect(() => {
        Vibration.vibrate([0, 300, 100, 300, 100, 300]);
    }, []);

    // Transition to rating
    useEffect(() => {
        if (status === 'rating') {
            SheetManager.hide('arrived-destination');
            SheetManager.show('rating');
        }
    }, [status]);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.arrivedIcon}>
                    <Ionicons name="checkmark-circle" size={64} color={colors.success} />
                </View>

                <Text style={styles.title}>¡Has llegado!</Text>
                <Text style={styles.subtitle} numberOfLines={2}>
                    {destination?.text || 'Tu destino'}
                </Text>

                <View style={styles.fareCard}>
                    <View style={styles.fareRow}>
                        <Text style={styles.fareLabel}>Total del viaje</Text>
                        <Text style={styles.fareAmount}>
                            ${(finalFare || estimatedFare || 0).toFixed(2)}
                        </Text>
                    </View>
                </View>

                <View style={styles.tipCard}>
                    <Ionicons name="information-circle-outline" size={20} color={colors.info} />
                    <Text style={styles.tipText}>
                        Por favor realiza el pago al conductor antes de bajar.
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
        alignItems: 'center',
        paddingVertical: spacing[6],
    },
    arrivedIcon: {
        marginBottom: spacing[4],
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[2],
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing[6],
        paddingHorizontal: spacing[4],
    },
    fareCard: {
        width: '100%',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[5],
        marginBottom: spacing[4],
    },
    fareRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fareLabel: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    fareAmount: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.text,
    },
    tipCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        width: '100%',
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

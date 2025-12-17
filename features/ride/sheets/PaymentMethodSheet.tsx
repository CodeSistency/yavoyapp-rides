/**
 * PaymentMethodSheet
 * 
 * Fourth step - selecting payment method.
 */

import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRideStore } from '../store';
import { PaymentMethodType } from '../types';

const PAYMENT_METHODS = [
    {
        type: 'cash' as PaymentMethodType,
        name: 'Efectivo',
        icon: 'cash-outline',
        description: 'Paga al conductor al finalizar',
    },
    {
        type: 'mobile_payment' as PaymentMethodType,
        name: 'Pago Móvil',
        icon: 'phone-portrait-outline',
        description: 'Transfiere al conductor',
    },
    {
        type: 'card' as PaymentMethodType,
        name: 'Tarjeta',
        icon: 'card-outline',
        description: 'Débito o crédito',
    },
];

export default function PaymentMethodSheet(props: SheetProps<'payment-method'>) {
    const selectedPaymentMethod = useRideStore((s) => s.selectedPaymentMethod);
    const setSelectedPaymentMethod = useRideStore((s) => s.setSelectedPaymentMethod);
    const setStatus = useRideStore((s) => s.setStatus);
    const estimatedFare = useRideStore((s) => s.estimatedFare);

    const handleSelectPayment = useCallback((type: PaymentMethodType) => {
        setSelectedPaymentMethod(type);
    }, [setSelectedPaymentMethod]);

    const handleConfirm = useCallback(() => {
        if (!selectedPaymentMethod) return;
        setStatus('searching_driver');
        SheetManager.hide('payment-method');
        SheetManager.show('searching-driver');
    }, [selectedPaymentMethod, setStatus]);

    const handleBack = useCallback(() => {
        setStatus('selecting_vehicle');
        SheetManager.hide('payment-method');
        SheetManager.show('select-vehicle');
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
                    <Text style={styles.title}>Método de pago</Text>
                </View>

                {PAYMENT_METHODS.map((method) => {
                    const isSelected = selectedPaymentMethod === method.type;
                    return (
                        <TouchableOpacity
                            key={method.type}
                            style={[styles.paymentCard, isSelected && styles.paymentCardSelected]}
                            onPress={() => handleSelectPayment(method.type)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.paymentIcon, isSelected && styles.paymentIconSelected]}>
                                <Ionicons
                                    name={method.icon as any}
                                    size={24}
                                    color={isSelected ? colors.white : colors.primary}
                                />
                            </View>

                            <View style={styles.paymentInfo}>
                                <Text style={[styles.paymentName, isSelected && styles.paymentNameSelected]}>
                                    {method.name}
                                </Text>
                                <Text style={styles.paymentDescription}>{method.description}</Text>
                            </View>

                            {isSelected && (
                                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                            )}
                        </TouchableOpacity>
                    );
                })}

                {/* Fare Summary */}
                <View style={styles.fareContainer}>
                    <Text style={styles.fareLabel}>Total estimado</Text>
                    <Text style={styles.fareAmount}>
                        ${estimatedFare?.toFixed(2) || '0.00'}
                    </Text>
                </View>

                <TouchableOpacity
                    style={[styles.confirmButton, !selectedPaymentMethod && styles.confirmButtonDisabled]}
                    onPress={handleConfirm}
                    disabled={!selectedPaymentMethod}
                >
                    <Text style={styles.confirmButtonText}>Solicitar viaje</Text>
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
    paymentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginBottom: spacing[3],
        borderWidth: 2,
        borderColor: 'transparent',
    },
    paymentCardSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryMuted,
    },
    paymentIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    paymentIconSelected: {
        backgroundColor: colors.primary,
    },
    paymentInfo: {
        flex: 1,
    },
    paymentName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    paymentNameSelected: {
        color: colors.primary,
    },
    paymentDescription: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 2,
    },
    fareContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        marginTop: spacing[2],
        marginBottom: spacing[4],
    },
    fareLabel: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    fareAmount: {
        fontSize: 24,
        fontWeight: '700',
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
        ...shadows.md,
    },
    confirmButtonDisabled: {
        backgroundColor: colors.border,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
        marginRight: spacing[2],
    },
});

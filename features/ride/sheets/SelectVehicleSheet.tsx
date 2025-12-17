/**
 * SelectVehicleSheet
 * 
 * Third step - selecting vehicle type and tier.
 * Features:
 * - Pills/tabs for vehicle type selection
 * - Shimmer skeleton loading states
 * - Tier cards with selection
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { hapticSelection, hapticMedium, hapticLight } from '@/shared/utils/haptics';
import { ShimmerSkeleton, TierCardSkeleton, VehicleTypePillsSkeleton } from '@/shared/components/ShimmerSkeleton';
import { useRideStore } from '../store';
import { useRide } from '../hooks';
import { VehicleType, VehicleTier } from '../types';

export default function SelectVehicleSheet(props: SheetProps<'select-vehicle'>) {
    const { vehicleTypes, isLoadingVehicleTypes } = useRide();
    const selectedVehicleType = useRideStore((s) => s.selectedVehicleType);
    const selectedTier = useRideStore((s) => s.selectedTier);
    const setSelectedVehicleType = useRideStore((s) => s.setSelectedVehicleType);
    const setSelectedTier = useRideStore((s) => s.setSelectedTier);
    const setEstimatedFare = useRideStore((s) => s.setEstimatedFare);
    const setStatus = useRideStore((s) => s.setStatus);

    // Local state for active vehicle type tab
    const [activeTypeId, setActiveTypeId] = useState<number | null>(null);

    // Set initial active type when data loads
    useEffect(() => {
        if (vehicleTypes.length > 0 && activeTypeId === null) {
            setActiveTypeId(vehicleTypes[0].id);
        }
    }, [vehicleTypes, activeTypeId]);

    const activeType = vehicleTypes.find((v) => v.id === activeTypeId) || vehicleTypes[0];

    const handleSelectType = useCallback((typeId: number) => {
        hapticSelection();
        setActiveTypeId(typeId);
        // Clear tier selection when changing type
        setSelectedTier(null);
        setSelectedVehicleType(null);
    }, [setSelectedTier, setSelectedVehicleType]);

    const handleSelectTier = useCallback((vehicleType: VehicleType, tier: VehicleTier) => {
        hapticMedium();
        setSelectedVehicleType(vehicleType);
        setSelectedTier(tier);
        setEstimatedFare(tier.estimatedPrice);
    }, [setSelectedVehicleType, setSelectedTier, setEstimatedFare]);

    const handleConfirm = useCallback(() => {
        if (!selectedTier) return;
        setStatus('selecting_payment');
        SheetManager.hide('select-vehicle');
        SheetManager.show('payment-method');
    }, [selectedTier, setStatus]);

    const handleBack = useCallback(() => {
        setStatus('confirming_origin');
        SheetManager.hide('select-vehicle');
        SheetManager.show('confirm-origin');
    }, [setStatus]);

    // Render loading skeleton
    if (isLoadingVehicleTypes) {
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
                        <Text style={styles.title}>Elige tu viaje</Text>
                    </View>

                    {/* Pills Skeleton */}
                    <VehicleTypePillsSkeleton />

                    {/* Tier Cards Skeleton */}
                    <View style={styles.tiersContainer}>
                        <TierCardSkeleton />
                        <TierCardSkeleton />
                        <TierCardSkeleton />
                    </View>

                    {/* Button Skeleton */}
                    <ShimmerSkeleton
                        width="100%"
                        height={52}
                        borderRadius={borderRadius.lg}
                        style={{ marginTop: spacing[4] }}
                    />
                </View>
            </ActionSheet>
        );
    }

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
                    <Text style={styles.title}>Elige tu viaje</Text>
                </View>

                {/* Vehicle Type Pills */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.pillsContainer}
                >
                    {vehicleTypes.map((type) => {
                        const isActive = type.id === activeTypeId;
                        return (
                            <TouchableOpacity
                                key={type.id}
                                style={[styles.pill, isActive && styles.pillActive]}
                                onPress={() => handleSelectType(type.id)}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={type.icon as any || 'car'}
                                    size={18}
                                    color={isActive ? colors.white : colors.textSecondary}
                                    style={styles.pillIcon}
                                />
                                <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                                    {type.displayName}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Tier Cards */}
                <ScrollView
                    style={styles.tiersScrollView}
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View
                        key={activeTypeId}
                        entering={FadeIn.duration(200)}
                        style={styles.tiersContainer}
                    >
                        {activeType?.tiers.map((tier) => {
                            const isSelected = selectedTier?.id === tier.id;
                            return (
                                <TouchableOpacity
                                    key={tier.id}
                                    style={[styles.tierCard, isSelected && styles.tierCardSelected]}
                                    onPress={() => activeType && handleSelectTier(activeType, tier)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.tierIcon}>
                                        <Ionicons
                                            name={activeType?.icon as any || 'car'}
                                            size={28}
                                            color={isSelected ? colors.primary : colors.textSecondary}
                                        />
                                    </View>

                                    <View style={styles.tierInfo}>
                                        <Text style={[styles.tierName, isSelected && styles.tierNameSelected]}>
                                            {tier.name}
                                        </Text>
                                        <Text style={styles.tierTime}>
                                            {tier.estimatedTime} min • {tier.maxPassengers} pasajeros
                                        </Text>
                                        <View style={styles.tierFeatures}>
                                            {tier.features.slice(0, 2).map((feature, index) => (
                                                <View key={index} style={styles.featureBadge}>
                                                    <Text style={styles.featureText}>{feature}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>

                                    <View style={styles.tierPriceContainer}>
                                        <Text style={[styles.tierPrice, isSelected && styles.tierPriceSelected]}>
                                            ${tier.estimatedPrice.toFixed(2)}
                                        </Text>
                                    </View>

                                    {isSelected && (
                                        <View style={styles.checkmark}>
                                            <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </Animated.View>
                </ScrollView>

                <TouchableOpacity
                    style={[styles.confirmButton, !selectedTier && styles.confirmButtonDisabled]}
                    onPress={handleConfirm}
                    disabled={!selectedTier}
                >
                    <Text style={styles.confirmButtonText}>
                        {selectedTier
                            ? `Continuar • $${selectedTier.estimatedPrice.toFixed(2)}`
                            : 'Selecciona un vehículo'
                        }
                    </Text>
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
        maxHeight: 520,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing[3],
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
    // Pills
    pillsContainer: {
        paddingBottom: spacing[3],
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        paddingVertical: spacing[2],
        paddingHorizontal: spacing[4],
        borderRadius: 20,
        marginRight: spacing[2],
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    pillActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    pillIcon: {
        marginRight: spacing[1],
    },
    pillText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    pillTextActive: {
        color: colors.white,
    },
    // Tiers
    tiersScrollView: {
        maxHeight: 300,
    },
    tiersContainer: {
        paddingBottom: spacing[2],
    },
    tierCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[3],
        marginBottom: spacing[2],
        borderWidth: 2,
        borderColor: 'transparent',
    },
    tierCardSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryMuted,
    },
    tierIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
        ...shadows.sm,
    },
    tierInfo: {
        flex: 1,
    },
    tierName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    tierNameSelected: {
        color: colors.primary,
    },
    tierTime: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 2,
    },
    tierFeatures: {
        flexDirection: 'row',
        marginTop: spacing[1],
    },
    featureBadge: {
        backgroundColor: colors.white,
        paddingHorizontal: spacing[2],
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        marginRight: spacing[1],
    },
    featureText: {
        fontSize: 11,
        color: colors.textSecondary,
    },
    tierPriceContainer: {
        marginRight: spacing[2],
    },
    tierPrice: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    tierPriceSelected: {
        color: colors.primary,
    },
    checkmark: {
        position: 'absolute',
        top: spacing[2],
        right: spacing[2],
    },
    confirmButton: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[4],
        alignItems: 'center',
        marginTop: spacing[3],
        ...shadows.md,
    },
    confirmButtonDisabled: {
        backgroundColor: colors.border,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
    },
});

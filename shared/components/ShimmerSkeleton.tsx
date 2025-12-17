/**
 * ShimmerSkeleton Component
 * 
 * Animated skeleton loading placeholder using Reanimated.
 * Features:
 * - Smooth shimmer/pulse animation
 * - Configurable dimensions and border radius
 * - Uses design system colors
 */

import React, { useEffect } from 'react';
import { ViewStyle, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { colors, borderRadius as br } from '@/shared/styles';

interface ShimmerSkeletonProps {
    width: number | string;
    height: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export function ShimmerSkeleton({
    width,
    height,
    borderRadius = br.md,
    style,
}: ShimmerSkeletonProps) {
    const opacity = useSharedValue(0.5);

    useEffect(() => {
        opacity.value = withRepeat(
            withTiming(1, {
                duration: 800,
                easing: Easing.inOut(Easing.ease),
            }),
            -1,
            true // reverse
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    width: typeof width === 'number' ? width : '100%',
                    height,
                    borderRadius,
                },
                animatedStyle,
                style,
            ]}
        />
    );
}

// Pre-built skeleton components for common use cases
export function TierCardSkeleton() {
    return (
        <Animated.View style={skeletonStyles.tierCard}>
            <ShimmerSkeleton width={48} height={48} borderRadius={br.md} />
            <Animated.View style={skeletonStyles.tierInfo}>
                <ShimmerSkeleton width={100} height={16} borderRadius={br.sm} />
                <ShimmerSkeleton width={80} height={12} borderRadius={br.sm} style={{ marginTop: 6 }} />
                <Animated.View style={skeletonStyles.tierFeatures}>
                    <ShimmerSkeleton width={40} height={16} borderRadius={br.sm} />
                    <ShimmerSkeleton width={40} height={16} borderRadius={br.sm} style={{ marginLeft: 8 }} />
                </Animated.View>
            </Animated.View>
            <ShimmerSkeleton width={60} height={22} borderRadius={br.sm} />
        </Animated.View>
    );
}

export function VehicleTypePillsSkeleton() {
    return (
        <Animated.View style={skeletonStyles.pillsContainer}>
            <ShimmerSkeleton width={80} height={36} borderRadius={18} />
            <ShimmerSkeleton width={100} height={36} borderRadius={18} style={{ marginLeft: 8 }} />
            <ShimmerSkeleton width={70} height={36} borderRadius={18} style={{ marginLeft: 8 }} />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.skeletonBase,
    },
});

const skeletonStyles = StyleSheet.create({
    tierCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: br.lg,
        padding: 12,
        marginBottom: 8,
    },
    tierInfo: {
        flex: 1,
        marginLeft: 12,
    },
    tierFeatures: {
        flexDirection: 'row',
        marginTop: 8,
    },
    pillsContainer: {
        flexDirection: 'row',
        paddingVertical: 8,
    },
});


/**
 * Button Component
 * 
 * Reusable button with multiple variants.
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    loading?: boolean;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    style?: ViewStyle;
    textStyle?: TextStyle;
    fullWidth?: boolean;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    iconPosition = 'left',
    style,
    textStyle,
    fullWidth = false,
}: ButtonProps) {
    const isDisabled = disabled || loading;

    const containerStyles = [
        styles.base,
        styles[`${variant}Container`],
        styles[`${size}Container`],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
    ];

    const textStyles = [
        styles.text,
        styles[`${variant}Text`],
        styles[`${size}Text`],
        isDisabled && styles.disabledText,
        textStyle,
    ];

    return (
        <TouchableOpacity
            style={containerStyles}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary}
                />
            ) : (
                <>
                    {icon && iconPosition === 'left' && icon}
                    <Text style={textStyles}>{title}</Text>
                    {icon && iconPosition === 'right' && icon}
                </>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: borderRadius.lg,
    },
    fullWidth: {
        width: '100%',
    },
    disabled: {
        opacity: 0.5,
    },
    disabledText: {
        opacity: 0.7,
    },
    text: {
        fontWeight: '600',
    },

    // Variants - Container
    primaryContainer: {
        backgroundColor: colors.primary,
        ...shadows.md,
    },
    secondaryContainer: {
        backgroundColor: colors.surfaceSecondary,
    },
    outlineContainer: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: colors.primary,
    },
    ghostContainer: {
        backgroundColor: 'transparent',
    },
    dangerContainer: {
        backgroundColor: colors.error,
        ...shadows.md,
    },

    // Variants - Text
    primaryText: {
        color: colors.white,
    },
    secondaryText: {
        color: colors.text,
    },
    outlineText: {
        color: colors.primary,
    },
    ghostText: {
        color: colors.primary,
    },
    dangerText: {
        color: colors.white,
    },

    // Sizes - Container
    smContainer: {
        paddingVertical: spacing[2],
        paddingHorizontal: spacing[3],
        gap: spacing[1],
    },
    mdContainer: {
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[5],
        gap: spacing[2],
    },
    lgContainer: {
        paddingVertical: spacing[4],
        paddingHorizontal: spacing[6],
        gap: spacing[2],
    },

    // Sizes - Text
    smText: {
        fontSize: 13,
    },
    mdText: {
        fontSize: 15,
    },
    lgText: {
        fontSize: 17,
    },
});

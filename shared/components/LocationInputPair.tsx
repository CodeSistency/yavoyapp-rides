/**
 * LocationInputPair Component
 * 
 * Reusable connected inputs for origin and destination.
 * Features visual connection between inputs and clear buttons.
 */

import React from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';

interface LocationInputPairProps {
    // Origin
    originValue: string;
    originPlaceholder?: string;
    originLabel?: string;
    onOriginChange?: (text: string) => void;
    onOriginFocus?: () => void;
    onOriginClear?: () => void;
    originEditable?: boolean;
    originLoading?: boolean;

    // Destination
    destinationValue: string;
    destinationPlaceholder?: string;
    destinationLabel?: string;
    onDestinationChange?: (text: string) => void;
    onDestinationFocus?: () => void;
    onDestinationClear?: () => void;
    destinationEditable?: boolean;
    destinationLoading?: boolean;
    destinationAutoFocus?: boolean;

    // Single mode (only one input)
    singleMode?: boolean;
    singleLabel?: string;
}

export function LocationInputPair({
    originValue,
    originPlaceholder = 'Tu ubicación',
    originLabel = 'Origen',
    onOriginChange,
    onOriginFocus,
    onOriginClear,
    originEditable = true,
    originLoading = false,

    destinationValue,
    destinationPlaceholder = '¿A dónde vas?',
    destinationLabel = 'Destino',
    onDestinationChange,
    onDestinationFocus,
    onDestinationClear,
    destinationEditable = true,
    destinationLoading = false,
    destinationAutoFocus = false,

    singleMode = false,
    singleLabel,
}: LocationInputPairProps) {

    const renderInput = (
        icon: keyof typeof Ionicons.glyphMap,
        iconColor: string,
        value: string,
        placeholder: string,
        label: string,
        onChange?: (text: string) => void,
        onFocus?: () => void,
        onClear?: () => void,
        editable: boolean = true,
        loading: boolean = false,
        autoFocus: boolean = false,
        isFirst: boolean = false,
        isLast: boolean = false,
    ) => (
        <View style={[
            styles.inputRow,
            isFirst && styles.inputRowFirst,
            isLast && styles.inputRowLast,
        ]}>
            <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
                <Ionicons name={icon} size={16} color={iconColor} />
            </View>
            <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{label}</Text>
                <TextInput
                    style={styles.input}
                    value={value}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textMuted}
                    onChangeText={onChange}
                    onFocus={onFocus}
                    editable={editable}
                    autoFocus={autoFocus}
                />
            </View>
            {loading ? (
                <ActivityIndicator size="small" color={colors.primary} style={styles.clearButton} />
            ) : value.length > 0 && onClear ? (
                <TouchableOpacity onPress={onClear} style={styles.clearButton}>
                    <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                </TouchableOpacity>
            ) : null}
        </View>
    );

    if (singleMode) {
        return (
            <View style={styles.container}>
                {renderInput(
                    'location',
                    colors.primary,
                    originValue,
                    originPlaceholder,
                    singleLabel || originLabel,
                    onOriginChange,
                    onOriginFocus,
                    onOriginClear,
                    originEditable,
                    originLoading,
                    false,
                    true,
                    true,
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Connection Line */}
            <View style={styles.connectionContainer}>
                <View style={[styles.dot, { backgroundColor: colors.markerPickup }]} />
                <View style={styles.connectionLine} />
                <View style={[styles.dot, { backgroundColor: colors.markerDestination }]} />
            </View>

            {/* Inputs */}
            <View style={styles.inputsWrapper}>
                {/* Origin Input */}
                {renderInput(
                    'radio-button-on',
                    colors.markerPickup,
                    originValue,
                    originPlaceholder,
                    originLabel,
                    onOriginChange,
                    onOriginFocus,
                    onOriginClear,
                    originEditable,
                    originLoading,
                    false,
                    true,
                    false,
                )}

                {/* Divider */}
                <View style={styles.divider} />

                {/* Destination Input */}
                {renderInput(
                    'location',
                    colors.markerDestination,
                    destinationValue,
                    destinationPlaceholder,
                    destinationLabel,
                    onDestinationChange,
                    onDestinationFocus,
                    onDestinationClear,
                    destinationEditable,
                    destinationLoading,
                    destinationAutoFocus,
                    false,
                    true,
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.xl,
        paddingVertical: spacing[2],
        paddingHorizontal: spacing[3],
        ...shadows.sm,
    },
    connectionContainer: {
        width: 24,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing[4],
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    connectionLine: {
        width: 2,
        flex: 1,
        backgroundColor: colors.border,
        marginVertical: spacing[1],
    },
    inputsWrapper: {
        flex: 1,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[2],
    },
    inputRowFirst: {
        paddingTop: spacing[1],
    },
    inputRowLast: {
        paddingBottom: spacing[1],
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: borderRadius.lg,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    inputContainer: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 11,
        fontWeight: '500',
        color: colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    input: {
        fontSize: 15,
        color: colors.text,
        fontWeight: '500',
        padding: 0,
    },
    clearButton: {
        padding: spacing[2],
    },
    divider: {
        height: 1,
        backgroundColor: colors.borderLight,
        marginLeft: 32 + spacing[3],
    },
});

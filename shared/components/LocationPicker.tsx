/**
 * LocationPicker Component
 * 
 * Map overlay for confirming/editing a location.
 * Features:
 * - Centered pin (map moves under it)
 * - Address card at TOP with Google Places search
 * - Confirm button at BOTTOM
 * - Back button
 * - Reverse geocoding on map drag
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    FlatList,
    Animated,
    Easing,
    Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useGooglePlacesSearch, GooglePlaceSuggestion, useReverseGeocode } from '@/shared/hooks';

interface Coordinates {
    latitude: number;
    longitude: number;
}

interface LocationPickerProps {
    title?: string;
    confirmButtonText?: string;
    initialAddress?: string;
    initialCoords?: Coordinates;
    onConfirm: (location: { text: string; coords: Coordinates }) => void;
    onCancel: () => void;
    onMapCenterChanged?: (coords: Coordinates) => void;
    mapCenter?: Coordinates | null;
}

export function LocationPicker({
    title = 'Confirma la ubicación',
    confirmButtonText = 'Confirmar aquí',
    initialAddress = '',
    initialCoords,
    onConfirm,
    onCancel,
    onMapCenterChanged,
    mapCenter,
}: LocationPickerProps) {
    const insets = useSafeAreaInsets();
    const [address, setAddress] = useState(initialAddress);
    const [currentCoords, setCurrentCoords] = useState<Coordinates | null>(initialCoords || null);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const pinScale = useRef(new Animated.Value(1)).current;

    // Hooks
    const placesSearch = useGooglePlacesSearch({
        debounceMs: 300,
        minQueryLength: 2,
    });
    const reverseGeocode = useReverseGeocode(350);

    // Update address when map center changes (user dragged map)
    useEffect(() => {
        if (mapCenter && mapCenter !== currentCoords) {
            setCurrentCoords(mapCenter);

            // Animate pin
            Animated.sequence([
                Animated.timing(pinScale, { toValue: 1.2, duration: 100, useNativeDriver: true }),
                Animated.timing(pinScale, { toValue: 1, duration: 100, useNativeDriver: true, easing: Easing.bounce }),
            ]).start();

            // Reverse geocode to get address
            reverseGeocode.getAddress(mapCenter).then((newAddress) => {
                if (newAddress) {
                    setAddress(newAddress);
                }
            });
        }
    }, [mapCenter]);

    // Handle text input change
    const handleAddressChange = useCallback((text: string) => {
        setAddress(text);
        placesSearch.setQuery(text);
        setShowSuggestions(text.length >= 2);
    }, [placesSearch]);

    // Handle suggestion selection
    const handleSelectSuggestion = useCallback(async (suggestion: GooglePlaceSuggestion) => {
        try {
            const withGeometry = await placesSearch.selectSuggestion(suggestion);
            if (withGeometry.geometry) {
                const coords = {
                    latitude: withGeometry.geometry.lat,
                    longitude: withGeometry.geometry.lng,
                };
                setAddress(suggestion.description);
                setCurrentCoords(coords);
                setShowSuggestions(false);
                placesSearch.clearSuggestions();
                Keyboard.dismiss();

                // Notify parent to move map
                onMapCenterChanged?.(coords);

                // Animate pin
                Animated.sequence([
                    Animated.timing(pinScale, { toValue: 1.3, duration: 150, useNativeDriver: true }),
                    Animated.timing(pinScale, { toValue: 1, duration: 150, useNativeDriver: true, easing: Easing.bounce }),
                ]).start();
            }
        } catch (error) {
            console.error('Error selecting suggestion:', error);
        }
    }, [placesSearch, onMapCenterChanged]);

    // Handle confirm
    const handleConfirm = useCallback(() => {
        if (!currentCoords) return;
        onConfirm({
            text: address || 'Ubicación seleccionada',
            coords: currentCoords,
        });
    }, [address, currentCoords, onConfirm]);

    // Render suggestion item
    const renderSuggestionItem = useCallback(({ item }: { item: GooglePlaceSuggestion }) => (
        <TouchableOpacity
            style={styles.suggestionItem}
            onPress={() => handleSelectSuggestion(item)}
        >
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <View style={styles.suggestionText}>
                <Text style={styles.suggestionMain} numberOfLines={1}>{item.mainText}</Text>
                <Text style={styles.suggestionSecondary} numberOfLines={1}>{item.secondaryText}</Text>
            </View>
        </TouchableOpacity>
    ), [handleSelectSuggestion]);

    return (
        <View style={styles.container} pointerEvents="box-none">
            {/* Centered Pin */}
            <View style={styles.pinContainer} pointerEvents="none">
                <Animated.View style={[styles.pin, { transform: [{ scale: pinScale }] }]}>
                    <Ionicons name="location" size={32} color={colors.primary} />
                </Animated.View>
                <View style={styles.pinShadow} />
            </View>

            {/* Back Button */}
            <View style={[styles.backButtonContainer, { top: insets.top + 8 }]}>
                <TouchableOpacity style={styles.backButton} onPress={onCancel}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            {/* Address Card (TOP) */}
            <View style={[styles.addressCard, { top: insets.top + 60 }]}>
                <Text style={styles.title}>{title}</Text>

                <View style={styles.inputWrapper}>
                    <Ionicons name="location" size={18} color={colors.primary} style={styles.inputIcon} />
                    <TextInput
                        style={styles.input}
                        value={address}
                        onChangeText={handleAddressChange}
                        placeholder="Buscar dirección..."
                        placeholderTextColor={colors.textMuted}
                        onFocus={() => setShowSuggestions(placesSearch.suggestions.length > 0)}
                    />
                    {(placesSearch.isLoading || reverseGeocode.isLoading) && (
                        <ActivityIndicator size="small" color={colors.primary} />
                    )}
                </View>

                {/* Suggestions List */}
                {showSuggestions && placesSearch.suggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                        <FlatList
                            data={placesSearch.suggestions}
                            renderItem={renderSuggestionItem}
                            keyExtractor={(item) => item.placeId}
                            keyboardShouldPersistTaps="handled"
                            style={styles.suggestionsList}
                        />
                    </View>
                )}
            </View>

            {/* Confirm Button (BOTTOM) */}
            <View style={[styles.buttonContainer, { bottom: insets.bottom + 24 }]}>
                <TouchableOpacity
                    style={[styles.confirmButton, !currentCoords && styles.confirmButtonDisabled]}
                    onPress={handleConfirm}
                    disabled={!currentCoords}
                >
                    <Text style={styles.confirmButtonText}>{confirmButtonText}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
    },
    pinContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 60, // Offset slightly above center
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
    },
    pin: {
        alignItems: 'center',
    },
    pinShadow: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(0,0,0,0.2)',
        marginTop: -4,
    },
    backButtonContainer: {
        position: 'absolute',
        left: spacing[4],
        zIndex: 30,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.md,
    },
    addressCard: {
        position: 'absolute',
        left: spacing[4],
        right: spacing[4],
        backgroundColor: colors.white,
        borderRadius: borderRadius.xl,
        padding: spacing[4],
        ...shadows.lg,
        zIndex: 20,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: spacing[3],
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing[3],
    },
    inputIcon: {
        marginRight: spacing[2],
    },
    input: {
        flex: 1,
        paddingVertical: spacing[3],
        fontSize: 15,
        color: colors.text,
    },
    suggestionsContainer: {
        marginTop: spacing[2],
        maxHeight: 200,
    },
    suggestionsList: {
        backgroundColor: colors.white,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
    },
    suggestionText: {
        flex: 1,
        marginLeft: spacing[2],
    },
    suggestionMain: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
    },
    suggestionSecondary: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    buttonContainer: {
        position: 'absolute',
        left: spacing[6],
        right: spacing[6],
        zIndex: 10,
    },
    confirmButton: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.xl,
        paddingVertical: spacing[4],
        alignItems: 'center',
        ...shadows.lg,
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

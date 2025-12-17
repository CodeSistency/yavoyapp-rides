/**
 * SelectDestinationSheet
 * 
 * Improved first step of the ride flow - selecting origin and destination.
 * Features:
 * - Dual connected inputs (origin + destination)
 * - Clear buttons for each input
 * - Quick places row for saved locations
 * - Continue button (enabled when both filled)
 */

import React, { useCallback, useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Keyboard,
} from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useGooglePlacesSearch, GooglePlaceSuggestion } from '@/shared/hooks';
import { useRideStore } from '../store';
import * as Location from 'expo-location';

type ActiveInput = 'origin' | 'destination' | null;

export default function SelectDestinationSheet(props: SheetProps<'select-destination'>) {
    const [activeInput, setActiveInput] = useState<ActiveInput>('destination');
    const [originText, setOriginText] = useState('');
    const [originCoords, setOriginCoords] = useState<{ latitude: number; longitude: number } | null>(null);
    const [destinationText, setDestinationText] = useState('');
    const [destinationCoords, setDestinationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
    const [isLoadingLocation, setIsLoadingLocation] = useState(true);

    const placesSearch = useGooglePlacesSearch({
        debounceMs: 300,
        minQueryLength: 2,
    });

    const setOrigin = useRideStore((s) => s.setOrigin);
    const setDestination = useRideStore((s) => s.setDestination);
    const setStatus = useRideStore((s) => s.setStatus);

    // Get current location on mount
    useEffect(() => {
        const getCurrentLocation = async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setOriginText('Ubicación no disponible');
                    setIsLoadingLocation(false);
                    return;
                }

                const location = await Location.getCurrentPositionAsync({});
                const coords = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                };
                setOriginCoords(coords);

                // Reverse geocode to get address
                const [address] = await Location.reverseGeocodeAsync(coords);
                if (address) {
                    const addressText = [
                        address.street,
                        address.streetNumber,
                        address.city,
                    ].filter(Boolean).join(', ') || 'Tu ubicación actual';
                    setOriginText(addressText);
                } else {
                    setOriginText('Tu ubicación actual');
                }
            } catch (error) {
                console.error('Error getting location:', error);
                setOriginText('Tu ubicación actual');
            } finally {
                setIsLoadingLocation(false);
            }
        };

        getCurrentLocation();
    }, []);

    // Handle input focus and search
    const handleOriginChange = useCallback((text: string) => {
        setOriginText(text);
        setOriginCoords(null); // Clear coords when typing
        placesSearch.setQuery(text);
    }, [placesSearch]);

    const handleDestinationChange = useCallback((text: string) => {
        setDestinationText(text);
        setDestinationCoords(null); // Clear coords when typing
        placesSearch.setQuery(text);
    }, [placesSearch]);

    const handleOriginClear = useCallback(() => {
        setOriginText('');
        setOriginCoords(null);
        placesSearch.clearSuggestions();
    }, [placesSearch]);

    const handleDestinationClear = useCallback(() => {
        setDestinationText('');
        setDestinationCoords(null);
        placesSearch.clearSuggestions();
    }, [placesSearch]);

    // Handle place selection
    const handleSelectPlace = useCallback(async (suggestion: GooglePlaceSuggestion) => {
        try {
            const withGeometry = await placesSearch.selectSuggestion(suggestion);

            if (withGeometry.geometry) {
                const coords = {
                    latitude: withGeometry.geometry.lat,
                    longitude: withGeometry.geometry.lng,
                };

                if (activeInput === 'origin') {
                    setOriginText(suggestion.description);
                    setOriginCoords(coords);
                    setActiveInput('destination');
                } else {
                    setDestinationText(suggestion.description);
                    setDestinationCoords(coords);
                }

                placesSearch.clearSuggestions();
                Keyboard.dismiss();
            }
        } catch (error) {
            console.error('Error selecting place:', error);
        }
    }, [activeInput, placesSearch]);

    // Handle continue - both inputs must be filled
    const canContinue = originCoords !== null && destinationCoords !== null;

    const handleContinue = useCallback(() => {
        if (!canContinue) return;

        setOrigin({
            text: originText,
            coords: originCoords!,
        });
        setDestination({
            text: destinationText,
            coords: destinationCoords!,
        });
        setStatus('confirming_origin');
        SheetManager.hide('select-destination');
    }, [canContinue, originText, originCoords, destinationText, destinationCoords, setOrigin, setDestination, setStatus]);

    // Quick place handlers
    const handleQuickPlacePress = useCallback((type: 'home' | 'work' | 'add') => {
        if (type === 'add') {
            // Open category selection sheet
            SheetManager.show('select-place-category');
        } else {
            // TODO: In the future, load saved place from store
            // For now, open the add sheet with the category pre-selected
            SheetManager.show('add-saved-place', {
                payload: { category: type },
            });
        }
    }, []);

    const renderPlaceItem = useCallback(({ item }: { item: GooglePlaceSuggestion }) => (
        <TouchableOpacity
            style={styles.placeItem}
            onPress={() => handleSelectPlace(item)}
            activeOpacity={0.7}
        >
            <View style={styles.placeIconContainer}>
                <Ionicons name="location" size={20} color={colors.primary} />
            </View>
            <View style={styles.placeTextContainer}>
                <Text style={styles.placeMainText}>{item.mainText}</Text>
                <Text style={styles.placeSecondaryText}>{item.secondaryText}</Text>
            </View>
        </TouchableOpacity>
    ), [handleSelectPlace]);

    const handleClose = useCallback(() => {
        setStatus('idle');
        SheetManager.hide('select-destination');
    }, [setStatus]);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled={true}
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>¿A dónde quieres ir?</Text>
                </View>

                {/* Connected Inputs */}
                <View style={styles.inputsContainer}>
                    {/* Connection Line */}
                    <View style={styles.connectionContainer}>
                        <View style={[styles.dot, { backgroundColor: colors.markerPickup }]} />
                        <View style={styles.connectionLine} />
                        <View style={[styles.dot, { backgroundColor: colors.markerDestination }]} />
                    </View>

                    {/* Inputs */}
                    <View style={styles.inputsWrapper}>
                        {/* Origin Input */}
                        <TouchableOpacity
                            style={[
                                styles.inputRow,
                                activeInput === 'origin' && styles.inputRowActive,
                            ]}
                            onPress={() => setActiveInput('origin')}
                            activeOpacity={0.8}
                        >
                            <View style={styles.inputContent}>
                                <Text style={styles.inputLabel}>Tu Dirección</Text>
                                {activeInput === 'origin' ? (
                                    <TextInput
                                        style={styles.input}
                                        value={originText}
                                        onChangeText={handleOriginChange}
                                        placeholder="¿Dónde estás?"
                                        placeholderTextColor={colors.textMuted}
                                        autoFocus={false}
                                    />
                                ) : (
                                    <Text
                                        style={[styles.inputText, !originText && styles.inputPlaceholder]}
                                        numberOfLines={1}
                                    >
                                        {isLoadingLocation ? 'Obteniendo ubicación...' : (originText || '¿Dónde estás?')}
                                    </Text>
                                )}
                            </View>
                            {isLoadingLocation && activeInput !== 'origin' ? (
                                <ActivityIndicator size="small" color={colors.primary} />
                            ) : originText.length > 0 && activeInput === 'origin' ? (
                                <TouchableOpacity onPress={handleOriginClear} style={styles.clearButton}>
                                    <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                                </TouchableOpacity>
                            ) : null}
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.divider} />

                        {/* Destination Input */}
                        <TouchableOpacity
                            style={[
                                styles.inputRow,
                                activeInput === 'destination' && styles.inputRowActive,
                            ]}
                            onPress={() => setActiveInput('destination')}
                            activeOpacity={0.8}
                        >
                            <View style={styles.inputContent}>
                                <Text style={styles.inputLabel}>Destino</Text>
                                {activeInput === 'destination' ? (
                                    <TextInput
                                        style={styles.input}
                                        value={destinationText}
                                        onChangeText={handleDestinationChange}
                                        placeholder="¿A dónde vas?"
                                        placeholderTextColor={colors.textMuted}
                                        autoFocus={true}
                                    />
                                ) : (
                                    <Text
                                        style={[styles.inputText, !destinationText && styles.inputPlaceholder]}
                                        numberOfLines={1}
                                    >
                                        {destinationText || '¿A dónde vas?'}
                                    </Text>
                                )}
                            </View>
                            {destinationText.length > 0 && activeInput === 'destination' && (
                                <TouchableOpacity onPress={handleDestinationClear} style={styles.clearButton}>
                                    <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Quick Places Row */}
                <View style={styles.quickPlaces}>
                    <TouchableOpacity
                        style={styles.quickPlace}
                        onPress={() => handleQuickPlacePress('home')}
                    >
                        <View style={styles.quickPlaceIcon}>
                            <Ionicons name="home" size={18} color={colors.primary} />
                        </View>
                        <Text style={styles.quickPlaceText}>Casa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.quickPlace}
                        onPress={() => handleQuickPlacePress('work')}
                    >
                        <View style={styles.quickPlaceIcon}>
                            <Ionicons name="briefcase" size={18} color={colors.primary} />
                        </View>
                        <Text style={styles.quickPlaceText}>Trabajo</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.quickPlace}
                        onPress={() => handleQuickPlacePress('add')}
                    >
                        <View style={[styles.quickPlaceIcon, styles.quickPlaceIconAdd]}>
                            <Ionicons name="add" size={18} color={colors.primary} />
                        </View>
                        <Text style={styles.quickPlaceText}>Agregar</Text>
                    </TouchableOpacity>
                </View>

                {/* Search Results */}
                {placesSearch.isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color={colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={placesSearch.suggestions}
                        renderItem={renderPlaceItem}
                        keyExtractor={(item) => item.placeId}
                        style={styles.resultsList}
                        keyboardShouldPersistTaps="handled"
                        ListEmptyComponent={
                            activeInput && (activeInput === 'origin' ? originText : destinationText).length >= 2 ? (
                                <Text style={styles.emptyText}>No se encontraron resultados</Text>
                            ) : (
                                <Text style={styles.hintText}>
                                    {activeInput === 'origin'
                                        ? 'Ingresa tu ubicación de recogida'
                                        : 'Ingresa tu destino para buscar'}
                                </Text>
                            )
                        }
                    />
                )}

                {placesSearch.error && (
                    <Text style={styles.errorText}>{placesSearch.error}</Text>
                )}

                {/* Continue Button */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.continueButton, !canContinue && styles.continueButtonDisabled]}
                        onPress={handleContinue}
                        disabled={!canContinue}
                    >
                        <Text style={[styles.continueButtonText, !canContinue && styles.continueButtonTextDisabled]}>
                            Continuar
                        </Text>
                        <Ionicons
                            name="arrow-forward"
                            size={20}
                            color={canContinue ? colors.white : colors.textMuted}
                        />
                    </TouchableOpacity>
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
        height: '92%',
    },
    indicator: {
        backgroundColor: colors.border,
        width: 40,
    },
    content: {
        flex: 1,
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
    inputsContainer: {
        flexDirection: 'row',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.xl,
        paddingVertical: spacing[2],
        paddingHorizontal: spacing[3],
        marginBottom: spacing[4],
        ...shadows.sm,
    },
    connectionContainer: {
        width: 24,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing[3],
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
        paddingVertical: spacing[3],
        paddingHorizontal: spacing[2],
        borderRadius: borderRadius.lg,
    },
    inputRowActive: {
        backgroundColor: colors.white,
    },
    inputContent: {
        flex: 1,
    },
    inputLabel: {
        fontSize: 11,
        fontWeight: '600',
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
    inputText: {
        fontSize: 15,
        color: colors.text,
        fontWeight: '500',
    },
    inputPlaceholder: {
        color: colors.textMuted,
    },
    clearButton: {
        padding: spacing[2],
    },
    divider: {
        height: 1,
        backgroundColor: colors.borderLight,
        marginLeft: spacing[2],
    },
    quickPlaces: {
        flexDirection: 'row',
        marginBottom: spacing[4],
    },
    quickPlace: {
        alignItems: 'center',
        marginRight: spacing[4],
    },
    quickPlaceIcon: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[1],
    },
    quickPlaceIconAdd: {
        backgroundColor: colors.surfaceSecondary,
        borderWidth: 1,
        borderColor: colors.border,
        borderStyle: 'dashed',
    },
    quickPlaceText: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    loadingContainer: {
        padding: spacing[8],
        alignItems: 'center',
    },
    resultsList: {
        flex: 1,
    },
    placeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[3],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
    },
    placeIconContainer: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    placeTextContainer: {
        flex: 1,
    },
    placeMainText: {
        fontSize: 15,
        fontWeight: '500',
        color: colors.text,
    },
    placeSecondaryText: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 2,
    },
    emptyText: {
        textAlign: 'center',
        color: colors.textMuted,
        padding: spacing[8],
    },
    hintText: {
        textAlign: 'center',
        color: colors.textMuted,
        padding: spacing[8],
        fontStyle: 'italic',
    },
    errorText: {
        textAlign: 'center',
        color: colors.error,
        padding: spacing[4],
        fontSize: 14,
    },
    buttonContainer: {
        paddingTop: spacing[4],
        paddingBottom: spacing[2],
    },
    continueButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderRadius: borderRadius.xl,
        paddingVertical: spacing[4],
        ...shadows.md,
    },
    continueButtonDisabled: {
        backgroundColor: colors.surfaceSecondary,
    },
    continueButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
        marginRight: spacing[2],
    },
    continueButtonTextDisabled: {
        color: colors.textMuted,
    },
});

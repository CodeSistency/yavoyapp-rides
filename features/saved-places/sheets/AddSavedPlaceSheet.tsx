/**
 * AddSavedPlaceSheet
 * 
 * BottomSheet for adding a new saved place.
 * Features Google Places search and location confirmation.
 */

import React, { useCallback, useState } from 'react';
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
import { SavedPlaceType } from '../types/savedPlaces.types';
import { useSavedPlacesStore } from '../store/savedPlaces.store';

const categoryConfig: Record<SavedPlaceType, { icon: keyof typeof Ionicons.glyphMap; label: string }> = {
    home: { icon: 'home', label: 'Casa' },
    work: { icon: 'briefcase', label: 'Trabajo' },
    favorite: { icon: 'star', label: 'Favorito' },
};

export default function AddSavedPlaceSheet(props: SheetProps<'add-saved-place'>) {
    const category = (props.payload as { category: SavedPlaceType })?.category || 'favorite';
    const config = categoryConfig[category];

    const [selectedPlace, setSelectedPlace] = useState<{
        name: string;
        address: string;
        coords: { latitude: number; longitude: number };
    } | null>(null);

    const placesSearch = useGooglePlacesSearch({
        debounceMs: 300,
        minQueryLength: 2,
    });

    const addPlace = useSavedPlacesStore((s) => s.addPlace);

    const handleSelectPlace = useCallback(async (suggestion: GooglePlaceSuggestion) => {
        try {
            const withGeometry = await placesSearch.selectSuggestion(suggestion);

            if (withGeometry.geometry) {
                setSelectedPlace({
                    name: suggestion.mainText,
                    address: suggestion.description,
                    coords: {
                        latitude: withGeometry.geometry.lat,
                        longitude: withGeometry.geometry.lng,
                    },
                });
                placesSearch.clearSuggestions();
                Keyboard.dismiss();
            }
        } catch (error) {
            console.error('Error selecting place:', error);
        }
    }, [placesSearch]);

    const handleConfirm = useCallback(() => {
        if (!selectedPlace) return;

        addPlace({
            type: category,
            name: config.label,
            address: selectedPlace.address,
            coords: selectedPlace.coords,
        });

        SheetManager.hide('add-saved-place');
    }, [selectedPlace, addPlace, category, config.label]);

    const handleClearSelection = useCallback(() => {
        setSelectedPlace(null);
        placesSearch.setQuery('');
    }, [placesSearch]);

    const handleClose = useCallback(() => {
        SheetManager.hide('add-saved-place');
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

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.title}>Agregar {config.label}</Text>
                    </View>
                    <View style={styles.categoryBadge}>
                        <Ionicons name={config.icon} size={16} color={colors.primary} />
                    </View>
                </View>

                {/* Selected Place Card or Search Input */}
                {selectedPlace ? (
                    <View style={styles.selectedPlaceCard}>
                        <View style={styles.selectedPlaceIconContainer}>
                            <Ionicons name={config.icon} size={24} color={colors.primary} />
                        </View>
                        <View style={styles.selectedPlaceInfo}>
                            <Text style={styles.selectedPlaceName}>{config.label}</Text>
                            <Text style={styles.selectedPlaceAddress} numberOfLines={2}>
                                {selectedPlace.address}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={handleClearSelection} style={styles.clearButton}>
                            <Ionicons name="close-circle" size={24} color={colors.textMuted} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.searchContainer}>
                        <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder={`Buscar dirección para ${config.label.toLowerCase()}...`}
                            placeholderTextColor={colors.textMuted}
                            value={placesSearch.query}
                            onChangeText={placesSearch.setQuery}
                            autoFocus
                        />
                        {placesSearch.query.length > 0 && (
                            <TouchableOpacity onPress={placesSearch.clearSuggestions}>
                                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Search Results */}
                {!selectedPlace && (
                    placesSearch.isLoading ? (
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
                                placesSearch.query.length >= 2 ? (
                                    <Text style={styles.emptyText}>No se encontraron resultados</Text>
                                ) : (
                                    <Text style={styles.hintText}>
                                        Ingresa la dirección de tu {config.label.toLowerCase()}
                                    </Text>
                                )
                            }
                        />
                    )
                )}

                {placesSearch.error && (
                    <Text style={styles.errorText}>{placesSearch.error}</Text>
                )}

                {/* Confirm Button */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.confirmButton, !selectedPlace && styles.confirmButtonDisabled]}
                        onPress={handleConfirm}
                        disabled={!selectedPlace}
                    >
                        <Text style={[styles.confirmButtonText, !selectedPlace && styles.confirmButtonTextDisabled]}>
                            Guardar {config.label}
                        </Text>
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
        height: '85%',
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
    headerTextContainer: {
        flex: 1,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    categoryBadge: {
        width: 36,
        height: 36,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedPlaceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.xl,
        padding: spacing[4],
        marginBottom: spacing[4],
        ...shadows.sm,
    },
    selectedPlaceIconContainer: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    selectedPlaceInfo: {
        flex: 1,
    },
    selectedPlaceName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    selectedPlaceAddress: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    clearButton: {
        padding: spacing[2],
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing[4],
        marginBottom: spacing[4],
        ...shadows.sm,
    },
    searchIcon: {
        marginRight: spacing[2],
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        paddingVertical: spacing[4],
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
    },
    confirmButton: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.xl,
        paddingVertical: spacing[4],
        alignItems: 'center',
        ...shadows.md,
    },
    confirmButtonDisabled: {
        backgroundColor: colors.surfaceSecondary,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
    },
    confirmButtonTextDisabled: {
        color: colors.textMuted,
    },
});

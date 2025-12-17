/**
 * SelectPlaceCategorySheet
 * 
 * BottomSheet for selecting saved place category (Casa, Trabajo, Favorito).
 * Opens when user taps the + button in quick places.
 */

import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { SavedPlaceType } from '../types/savedPlaces.types';

interface CategoryOption {
    type: SavedPlaceType;
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    description: string;
}

const categories: CategoryOption[] = [
    {
        type: 'home',
        icon: 'home',
        label: 'Casa',
        description: 'Tu hogar',
    },
    {
        type: 'work',
        icon: 'briefcase',
        label: 'Trabajo',
        description: 'Tu lugar de trabajo',
    },
    {
        type: 'favorite',
        icon: 'star',
        label: 'Favorito',
        description: 'Un lugar frecuente',
    },
];

export default function SelectPlaceCategorySheet(props: SheetProps<'select-place-category'>) {
    const handleSelectCategory = useCallback((type: SavedPlaceType) => {
        SheetManager.hide('select-place-category');
        // Show add saved place sheet with selected category
        setTimeout(() => {
            SheetManager.show('add-saved-place', {
                payload: { category: type },
            });
        }, 300);
    }, []);

    const handleClose = useCallback(() => {
        SheetManager.hide('select-place-category');
    }, []);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>Agregar lugar guardado</Text>
                    <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                <Text style={styles.subtitle}>
                    Selecciona el tipo de lugar que deseas guardar
                </Text>

                <View style={styles.categoriesList}>
                    {categories.map((category) => (
                        <TouchableOpacity
                            key={category.type}
                            style={styles.categoryItem}
                            onPress={() => handleSelectCategory(category.type)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.categoryIconContainer}>
                                <Ionicons name={category.icon} size={24} color={colors.primary} />
                            </View>
                            <View style={styles.categoryTextContainer}>
                                <Text style={styles.categoryLabel}>{category.label}</Text>
                                <Text style={styles.categoryDescription}>{category.description}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                        </TouchableOpacity>
                    ))}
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
        paddingBottom: spacing[8],
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing[2],
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
    },
    closeButton: {
        padding: spacing[2],
    },
    subtitle: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing[4],
    },
    categoriesList: {
        gap: spacing[3],
    },
    categoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.xl,
        padding: spacing[4],
        ...shadows.sm,
    },
    categoryIconContainer: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[4],
    },
    categoryTextContainer: {
        flex: 1,
    },
    categoryLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    categoryDescription: {
        fontSize: 13,
        color: colors.textSecondary,
    },
});

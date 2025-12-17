/**
 * RatingSheet
 * 
 * Post-trip rating sheet.
 */

import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRideStore } from '../store';
import { useRide } from '../hooks';

export default function RatingSheet(props: SheetProps<'rating'>) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const assignedDriver = useRideStore((s) => s.assignedDriver);
    const { submitRating, isSubmittingRating } = useRide();

    const handleSubmit = useCallback(async () => {
        await submitRating(rating, comment || undefined);
        SheetManager.hide('rating');
    }, [rating, comment, submitRating]);

    const handleSkip = useCallback(() => {
        const resetRide = useRideStore.getState().resetRide;
        resetRide();
        SheetManager.hide('rating');
    }, []);

    return (
        <ActionSheet
            id={props.sheetId}
            gestureEnabled
            closable={false}
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
        >
            <View style={styles.content}>
                <Text style={styles.title}>¿Cómo estuvo tu viaje?</Text>
                <Text style={styles.subtitle}>Califica tu experiencia con {assignedDriver?.name || 'el conductor'}</Text>

                {/* Star Rating */}
                <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity
                            key={star}
                            onPress={() => setRating(star)}
                            style={styles.starButton}
                        >
                            <Ionicons
                                name={star <= rating ? 'star' : 'star-outline'}
                                size={40}
                                color={star <= rating ? colors.warning : colors.border}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.ratingLabel}>
                    {rating === 5 && '¡Excelente!'}
                    {rating === 4 && 'Muy bien'}
                    {rating === 3 && 'Bien'}
                    {rating === 2 && 'Regular'}
                    {rating === 1 && 'Malo'}
                </Text>

                {/* Comment */}
                <TextInput
                    style={styles.commentInput}
                    placeholder="Cuéntanos más sobre tu experiencia (opcional)"
                    placeholderTextColor={colors.textMuted}
                    value={comment}
                    onChangeText={setComment}
                    multiline
                    numberOfLines={3}
                />

                {/* Submit Button */}
                <TouchableOpacity
                    style={[styles.submitButton, isSubmittingRating && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={isSubmittingRating}
                >
                    <Text style={styles.submitButtonText}>
                        {isSubmittingRating ? 'Enviando...' : 'Enviar calificación'}
                    </Text>
                </TouchableOpacity>

                {/* Skip */}
                <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                    <Text style={styles.skipButtonText}>Omitir</Text>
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
        alignItems: 'center',
        paddingVertical: spacing[6],
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[2],
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        marginBottom: spacing[6],
    },
    starsContainer: {
        flexDirection: 'row',
        marginBottom: spacing[2],
    },
    starButton: {
        padding: spacing[1],
    },
    ratingLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.primary,
        marginBottom: spacing[6],
    },
    commentInput: {
        width: '100%',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        padding: spacing[4],
        fontSize: 16,
        color: colors.text,
        textAlignVertical: 'top',
        minHeight: 100,
        marginBottom: spacing[4],
    },
    submitButton: {
        width: '100%',
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[4],
        alignItems: 'center',
        marginBottom: spacing[3],
        ...shadows.md,
    },
    submitButtonDisabled: {
        backgroundColor: colors.border,
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
    },
    skipButton: {
        paddingVertical: spacing[2],
    },
    skipButtonText: {
        fontSize: 14,
        color: colors.textMuted,
    },
});

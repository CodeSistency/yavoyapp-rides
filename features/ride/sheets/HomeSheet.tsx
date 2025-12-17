/**
 * HomeSheet
 * 
 * Persistent bottom sheet for the home screen.
 * Features:
 * - Non-dismissible (closable=false)
 * - Background interaction enabled (user can interact with map)
 * - Expandable with additional content (promotions, etc.)
 * - Haptic feedback on interactions
 * - Animated transitions
 */

import React, { useCallback, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ActionSheet, { SheetProps, SheetManager } from 'react-native-actions-sheet';
import Animated, {
    FadeIn,
    FadeOut,
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    interpolate,
    SharedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { hapticLight, hapticSelection } from '@/shared/utils/haptics';
import { useAuthStore } from '@/features/auth';
import { useHomePlace, useWorkPlace } from '@/features/saved-places';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function HomeSheet(props: SheetProps<'home-sheet'>) {
    const user = useAuthStore((s) => s.user);
    const homePlace = useHomePlace();
    const workPlace = useWorkPlace();
    const [isExpanded, setIsExpanded] = useState(false);

    // Animation values for quick places
    const homeScale = useSharedValue(1);
    const workScale = useSharedValue(1);
    const addScale = useSharedValue(1);

    const handleSearchPress = useCallback(() => {
        hapticLight();
        SheetManager.show('select-destination');
    }, []);

    const handleQuickPlace = useCallback((type: 'home' | 'work') => {
        hapticSelection();

        const place = type === 'home' ? homePlace : workPlace;
        if (place) {
            // TODO: Use saved place as destination
            console.log('Use saved place:', place);
        } else {
            // Open add place sheet
            SheetManager.show('add-saved-place', {
                payload: { category: type },
            });
        }
    }, [homePlace, workPlace]);

    const handleAddPlace = useCallback(() => {
        hapticLight();
        SheetManager.show('select-place-category');
    }, []);

    const handleExpand = useCallback((index: number) => {
        if (index > 0 && !isExpanded) {
            hapticSelection();
        }
        setIsExpanded(index > 0);
    }, [isExpanded]);

    // Press animation handlers
    const createPressHandlers = (scale: SharedValue<number>) => ({
        onPressIn: () => {
            scale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
        },
        onPressOut: () => {
            scale.value = withSpring(1, { damping: 15, stiffness: 400 });
        },
    });

    const homeAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: homeScale.value }],
    }));

    const workAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: workScale.value }],
    }));

    const addAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: addScale.value }],
    }));

    // Get time-based greeting
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Buenos días';
        if (hour < 19) return 'Buenas tardes';
        return 'Buenas noches';
    };

    return (
        <ActionSheet
            id={props.sheetId}
            closable={false}
            backgroundInteractionEnabled={true}
            isModal={false}
            gestureEnabled={true}
            containerStyle={styles.container}
            indicatorStyle={styles.indicator}
            snapPoints={[30, 60]}
            initialSnapIndex={0}
            onChange={handleExpand}
        >
            <View style={styles.content}>
                {/* Main Content - Always Visible */}
                <View style={styles.mainSection}>
                    <Animated.Text
                        entering={FadeIn.delay(100).duration(300)}
                        style={styles.greeting}
                    >
                        {getGreeting()}, {user?.name?.split(' ')[0] || 'Usuario'} 👋
                    </Animated.Text>
                    <Animated.Text
                        entering={FadeIn.delay(150).duration(300)}
                        style={styles.title}
                    >
                        ¿A dónde vas?
                    </Animated.Text>

                    {/* Search Button */}
                    <Animated.View entering={FadeIn.delay(200).duration(300)}>
                        <TouchableOpacity
                            style={styles.searchButton}
                            onPress={handleSearchPress}
                            activeOpacity={0.8}
                        >
                            <View style={styles.searchIconContainer}>
                                <Ionicons name="search" size={18} color={colors.white} />
                            </View>
                            <Text style={styles.searchButtonText}>Buscar destino</Text>
                            <Ionicons name="mic-outline" size={22} color={colors.textMuted} />
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Quick Places */}
                    <Animated.View
                        entering={FadeIn.delay(250).duration(300)}
                        style={styles.quickPlaces}
                    >
                        <AnimatedTouchable
                            style={[styles.quickPlace, homeAnimatedStyle]}
                            onPress={() => handleQuickPlace('home')}
                            {...createPressHandlers(homeScale)}
                            activeOpacity={1}
                        >
                            <View style={[
                                styles.quickPlaceIcon,
                                homePlace && styles.quickPlaceIconFilled
                            ]}>
                                <Ionicons
                                    name="home"
                                    size={22}
                                    color={homePlace ? colors.white : colors.primary}
                                />
                            </View>
                            <Text style={styles.quickPlaceText}>
                                {homePlace ? 'Casa' : 'Agregar'}
                            </Text>
                        </AnimatedTouchable>

                        <AnimatedTouchable
                            style={[styles.quickPlace, workAnimatedStyle]}
                            onPress={() => handleQuickPlace('work')}
                            {...createPressHandlers(workScale)}
                            activeOpacity={1}
                        >
                            <View style={[
                                styles.quickPlaceIcon,
                                workPlace && styles.quickPlaceIconFilled
                            ]}>
                                <Ionicons
                                    name="briefcase"
                                    size={22}
                                    color={workPlace ? colors.white : colors.primary}
                                />
                            </View>
                            <Text style={styles.quickPlaceText}>
                                {workPlace ? 'Trabajo' : 'Agregar'}
                            </Text>
                        </AnimatedTouchable>

                        <AnimatedTouchable
                            style={[styles.quickPlace, addAnimatedStyle]}
                            onPress={handleAddPlace}
                            {...createPressHandlers(addScale)}
                            activeOpacity={1}
                        >
                            <View style={[styles.quickPlaceIcon, styles.quickPlaceIconAdd]}>
                                <Ionicons name="add" size={22} color={colors.primary} />
                            </View>
                            <Text style={styles.quickPlaceText}>Más</Text>
                        </AnimatedTouchable>
                    </Animated.View>
                </View>

                {/* Expanded Content - Only visible when expanded */}
                {isExpanded && (
                    <Animated.View
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(150)}
                        style={styles.expandedSection}
                    >
                        <View style={styles.divider} />

                        {/* Promotions Section */}
                        <Text style={styles.sectionTitle}>Promociones</Text>
                        <TouchableOpacity
                            style={styles.promoCard}
                            activeOpacity={0.7}
                            onPress={() => hapticLight()}
                        >
                            <View style={styles.promoIconContainer}>
                                <Ionicons name="gift" size={24} color={colors.primary} />
                            </View>
                            <View style={styles.promoContent}>
                                <Text style={styles.promoTitle}>¡Primer viaje gratis!</Text>
                                <Text style={styles.promoDescription}>
                                    Usa el código YAVOY10 y obtén hasta $10 de descuento
                                </Text>
                            </View>
                            <View style={styles.promoArrow}>
                                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                            </View>
                        </TouchableOpacity>

                        {/* Refer a Friend */}
                        <TouchableOpacity
                            style={styles.referCard}
                            activeOpacity={0.7}
                            onPress={() => hapticLight()}
                        >
                            <Ionicons name="people" size={20} color={colors.success} />
                            <Text style={styles.referText}>Invita un amigo y gana $5</Text>
                            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                        </TouchableOpacity>

                        {/* Recent Destinations */}
                        <Text style={styles.sectionTitle}>Destinos recientes</Text>
                        <View style={styles.emptyRecent}>
                            <View style={styles.emptyRecentIcon}>
                                <Ionicons name="time-outline" size={28} color={colors.textMuted} />
                            </View>
                            <Text style={styles.emptyRecentText}>
                                Tus destinos recientes aparecerán aquí
                            </Text>
                        </View>
                    </Animated.View>
                )}

                {/* Expand Hint */}
                {!isExpanded && (
                    <Animated.View
                        entering={FadeIn.delay(300).duration(200)}
                        style={styles.expandHint}
                    >
                        <Text style={styles.expandHintText}>Desliza hacia arriba para ver más</Text>
                        <Ionicons name="chevron-up" size={16} color={colors.textMuted} />
                    </Animated.View>
                )}
            </View>
        </ActionSheet>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.background,
        borderTopLeftRadius: borderRadius['2xl'],
        borderTopRightRadius: borderRadius['2xl'],
    },
    indicator: {
        backgroundColor: colors.border,
        width: 40,
    },
    content: {
        paddingHorizontal: spacing[5],
        paddingBottom: spacing[6],
    },
    mainSection: {
        paddingTop: spacing[2],
    },
    greeting: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing[1],
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[4],
        letterSpacing: -0.5,
    },
    searchButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.xl,
        padding: spacing[3],
        paddingLeft: spacing[2],
        marginBottom: spacing[5],
        ...shadows.sm,
    },
    searchIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    searchButtonText: {
        flex: 1,
        fontSize: 16,
        color: colors.textMuted,
    },
    quickPlaces: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        gap: spacing[5],
    },
    quickPlace: {
        alignItems: 'center',
    },
    quickPlaceIcon: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: colors.primaryMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[2],
        ...shadows.sm,
    },
    quickPlaceIconFilled: {
        backgroundColor: colors.primary,
    },
    quickPlaceIconAdd: {
        backgroundColor: colors.surfaceSecondary,
        borderWidth: 2,
        borderColor: colors.border,
        borderStyle: 'dashed',
    },
    quickPlaceText: {
        fontSize: 12,
        fontWeight: '500',
        color: colors.textSecondary,
        textAlign: 'center',
    },
    expandedSection: {
        marginTop: spacing[4],
    },
    divider: {
        height: 1,
        backgroundColor: colors.borderLight,
        marginBottom: spacing[4],
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: spacing[3],
    },
    promoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primaryMuted,
        borderRadius: borderRadius.xl,
        padding: spacing[3],
        marginBottom: spacing[3],
        borderWidth: 1,
        borderColor: colors.primaryLight + '30',
    },
    promoIconContainer: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    promoContent: {
        flex: 1,
    },
    promoTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    promoDescription: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    promoArrow: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    referCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.successLight,
        borderRadius: borderRadius.lg,
        padding: spacing[3],
        marginBottom: spacing[4],
    },
    referText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
        marginLeft: spacing[2],
    },
    emptyRecent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[4],
    },
    emptyRecentIcon: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surfaceSecondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing[3],
    },
    emptyRecentText: {
        fontSize: 14,
        color: colors.textMuted,
    },
    expandHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: spacing[4],
    },
    expandHintText: {
        fontSize: 12,
        color: colors.textMuted,
        marginRight: spacing[1],
    },
});

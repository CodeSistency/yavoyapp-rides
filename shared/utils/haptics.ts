/**
 * Haptic Utility
 * 
 * Centralized haptic feedback using expo-haptics.
 * Provides consistent haptic patterns across the app.
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Light haptic feedback - for subtle interactions
 * Examples: button press, toggle switch, selection
 */
export const hapticLight = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
};

/**
 * Medium haptic feedback - for standard interactions
 * Examples: navigation, confirm action, pill selection
 */
export const hapticMedium = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
};

/**
 * Heavy haptic feedback - for important actions
 * Examples: ride confirmed, payment success
 */
export const hapticHeavy = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
};

/**
 * Selection haptic - for list/tab selection
 * Light and quick, good for rapid selection changes
 */
export const hapticSelection = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.selectionAsync();
    }
};

/**
 * Success haptic pattern - for successful operations
 * Examples: ride created, rating submitted
 */
export const hapticSuccess = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
};

/**
 * Warning haptic pattern - for alerts
 * Examples: no drivers available, low balance
 */
export const hapticWarning = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
};

/**
 * Error haptic pattern - for errors
 * Examples: ride cancelled, payment failed
 */
export const hapticError = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
};

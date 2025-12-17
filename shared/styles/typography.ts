/**
 * Design System - Typography
 * 
 * Consistent text styles across the app using system fonts.
 */

import { TextStyle } from 'react-native';

export const fontWeights = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
};

export const fontSizes = {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
};

export const lineHeights = {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
};

export const typography: Record<string, TextStyle> = {
    // Headings
    h1: {
        fontSize: fontSizes['3xl'],
        fontWeight: fontWeights.bold,
        lineHeight: fontSizes['3xl'] * lineHeights.tight,
    },
    h2: {
        fontSize: fontSizes['2xl'],
        fontWeight: fontWeights.bold,
        lineHeight: fontSizes['2xl'] * lineHeights.tight,
    },
    h3: {
        fontSize: fontSizes.xl,
        fontWeight: fontWeights.semibold,
        lineHeight: fontSizes.xl * lineHeights.tight,
    },
    h4: {
        fontSize: fontSizes.lg,
        fontWeight: fontWeights.semibold,
        lineHeight: fontSizes.lg * lineHeights.tight,
    },

    // Body
    body: {
        fontSize: fontSizes.base,
        fontWeight: fontWeights.regular,
        lineHeight: fontSizes.base * lineHeights.normal,
    },
    bodyMedium: {
        fontSize: fontSizes.base,
        fontWeight: fontWeights.medium,
        lineHeight: fontSizes.base * lineHeights.normal,
    },
    bodySmall: {
        fontSize: fontSizes.sm,
        fontWeight: fontWeights.regular,
        lineHeight: fontSizes.sm * lineHeights.normal,
    },

    // Labels
    label: {
        fontSize: fontSizes.sm,
        fontWeight: fontWeights.medium,
        lineHeight: fontSizes.sm * lineHeights.tight,
    },
    labelSmall: {
        fontSize: fontSizes.xs,
        fontWeight: fontWeights.medium,
        lineHeight: fontSizes.xs * lineHeights.tight,
    },

    // Caption
    caption: {
        fontSize: fontSizes.xs,
        fontWeight: fontWeights.regular,
        lineHeight: fontSizes.xs * lineHeights.normal,
    },

    // Button
    button: {
        fontSize: fontSizes.base,
        fontWeight: fontWeights.semibold,
        lineHeight: fontSizes.base * lineHeights.tight,
    },
    buttonSmall: {
        fontSize: fontSizes.sm,
        fontWeight: fontWeights.semibold,
        lineHeight: fontSizes.sm * lineHeights.tight,
    },
};

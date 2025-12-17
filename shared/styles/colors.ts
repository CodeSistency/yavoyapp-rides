/**
 * Design System - Colors
 * 
 * Centralized color palette for consistent theming across the app.
 * Inspired by modern ride-hailing apps with a clean, professional look.
 */

export const colors = {
    // Brand Colors
    primary: '#0066FF',
    primaryLight: '#338AFF',
    primaryDark: '#0052CC',
    primaryMuted: '#E6F0FF',

    // Semantic Colors
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#DBEAFE',

    // Neutral Colors
    white: '#FFFFFF',
    black: '#000000',
    background: '#FFFFFF',
    backgroundSecondary: '#F9FAFB',
    surface: '#FFFFFF',
    surfaceSecondary: '#F3F4F6',

    // Text Colors
    text: '#111827',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    textInverse: '#FFFFFF',

    // Border Colors
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    borderDark: '#D1D5DB',

    // Map Colors
    routeActive: '#0066FF',
    routeInactive: '#94A3B8',
    routeCompleted: '#10B981',
    markerPickup: '#10B981',
    markerDestination: '#EF4444',
    markerDriver: '#0066FF',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',

    // Skeleton
    skeletonBase: '#E5E7EB',
    skeletonHighlight: '#F3F4F6',
} as const;

export type ColorKeys = keyof typeof colors;

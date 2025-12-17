/**
 * Splash Screen
 * 
 * Initial screen that displays while auth state is being determined.
 * Handles navigation to login or main app based on auth status.
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Image, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useIsAuthenticated, useAuthLoading, useAuthHasRehydrated } from '@/features/auth';
import { colors } from '@/shared/styles';

export default function SplashScreen() {
    const router = useRouter();
    const isAuthenticated = useIsAuthenticated();
    const isLoading = useAuthLoading();
    const hasRehydrated = useAuthHasRehydrated();

    useEffect(() => {
        // Wait for auth to finish rehydrating
        if (!hasRehydrated || isLoading) {
            console.log('🔄 [SPLASH] Waiting for auth...', { hasRehydrated, isLoading });
            return;
        }

        console.log('✅ [SPLASH] Auth ready, isAuthenticated:', isAuthenticated);

        // Navigate based on auth status
        if (isAuthenticated) {
            router.replace('/(tabs)');
        } else {
            router.replace('/login');
        }
    }, [isAuthenticated, hasRehydrated, isLoading, router]);

    return (
        <View style={styles.container}>
            {/* You can add your app logo here */}
            <Text style={styles.title}>YaVoy</Text>
            <Text style={styles.subtitle}>Rides</Text>
            <ActivityIndicator
                size="large"
                color={colors.primary}
                style={styles.loader}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: colors.primary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 24,
        color: colors.textSecondary,
        marginBottom: 40,
    },
    loader: {
        marginTop: 20,
    },
});

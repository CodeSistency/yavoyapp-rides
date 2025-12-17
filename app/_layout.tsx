/**
 * Root Layout
 * 
 * Main app layout with all providers.
 * Auth navigation is handled by the splash screen.
 */

import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';

import { queryClient } from '@/shared/api';
import { SheetsProvider } from '@/sheets';
import { getWebSocketClient } from '@/shared/websocket';
import { API_CONFIG } from '@/shared/api';
import { useIsAuthenticated } from '@/features/auth';

export default function RootLayout() {
    const isAuthenticated = useIsAuthenticated();

    // Initialize WebSocket when authenticated
    useEffect(() => {
        if (!isAuthenticated) return;

        const initWebSocket = async () => {
            try {
                const wsClient = getWebSocketClient();
                await wsClient.initialize({
                    url: API_CONFIG.wsUrl,
                    namespace: '',
                    options: {
                        autoConnect: true,
                        reconnection: true,
                        reconnectionAttempts: 5,
                        timeout: 20000,
                    },
                });
                console.log('✅ [APP] WebSocket initialized');
            } catch (error) {
                console.error('❌ [APP] WebSocket initialization failed:', error);
            }
        };

        initWebSocket();

        return () => {
            getWebSocketClient().disconnect();
        };
    }, [isAuthenticated]);

    return (
        <GestureHandlerRootView style={styles.container}>
            <QueryClientProvider client={queryClient}>
                <SheetsProvider>
                    <Stack
                        screenOptions={{ headerShown: false }}
                        initialRouteName="splash"
                    >
                        <Stack.Screen name="splash" />
                        <Stack.Screen name="login" />
                        <Stack.Screen name="register" />
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen
                            name="modal"
                            options={{
                                presentation: 'modal',
                                headerShown: true,
                                title: 'Modal',
                            }}
                        />
                    </Stack>
                    <StatusBar style="auto" />
                </SheetsProvider>
            </QueryClientProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

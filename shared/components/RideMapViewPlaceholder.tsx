/**
 * RideMapView Placeholder Component
 * 
 * Placeholder for when react-native-maps is not available (Expo Go)
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/shared/styles';

interface RideMapViewProps {
    showsUserLocation?: boolean;
    showRoute?: boolean;
    onMapReady?: () => void;
}

export function RideMapView({
    showsUserLocation = true,
    showRoute = true,
    onMapReady,
}: RideMapViewProps) {
    React.useEffect(() => {
        onMapReady?.();
    }, [onMapReady]);

    return (
        <View style={styles.container}>
            <View style={styles.placeholder}>
                <Ionicons name="map" size={80} color={colors.border} />
                <Text style={styles.placeholderText}>Mapa de Google Maps</Text>
                <Text style={styles.placeholderSubtext}>
                    El mapa se mostrará aquí cuando se configure Google Maps
                </Text>
                <Text style={styles.infoText}>
                    📱 Para usar mapas, necesitas crear un development build
                </Text>
                <Text style={styles.infoText}>
                    Expo Go no soporta react-native-maps
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        padding: spacing[6],
    },
    placeholderText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textMuted,
        marginTop: spacing[4],
        textAlign: 'center',
    },
    placeholderSubtext: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing[2],
        textAlign: 'center',
    },
    infoText: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: spacing[3],
        textAlign: 'center',
    },
});

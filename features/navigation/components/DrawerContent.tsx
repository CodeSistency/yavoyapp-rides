/**
 * DrawerContent Component
 * 
 * Custom drawer content with user profile and menu items.
 */

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Image,
} from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useAuthStore } from '@/features/auth';

interface MenuItem {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    badge?: number;
}

export function DrawerContent(props: DrawerContentComponentProps) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);

    const menuItems: MenuItem[] = [
        {
            icon: 'car',
            label: 'Mis Viajes',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to trips
            },
        },
        {
            icon: 'pricetag',
            label: 'Promociones',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to promotions
            },
        },
        {
            icon: 'card',
            label: 'Pagos',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to payments
            },
        },
        {
            icon: 'heart',
            label: 'Lugares Guardados',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to saved places
            },
        },
        {
            icon: 'help-circle',
            label: 'Ayuda',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to help
            },
        },
        {
            icon: 'settings',
            label: 'Configuración',
            onPress: () => {
                props.navigation.closeDrawer();
                // Navigate to settings
            },
        },
    ];

    const handleLogout = async () => {
        props.navigation.closeDrawer();
        await logout();
        router.replace('/login');
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* User Header */}
            <TouchableOpacity style={styles.header} activeOpacity={0.8}>
                <View style={styles.avatar}>
                    {(user as any)?.profilePicture ? (
                        <Image source={{ uri: (user as any).profilePicture }} style={styles.avatarImage} />
                    ) : (
                        <Ionicons name="person" size={32} color={colors.white} />
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user?.name || 'Usuario'}</Text>
                    <View style={styles.ratingContainer}>
                        <Ionicons name="star" size={14} color={colors.warning} />
                        <Text style={styles.ratingText}>4.95</Text>
                    </View>
                </View>
                <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* Menu Items */}
            <ScrollView style={styles.menuContainer} showsVerticalScrollIndicator={false}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.menuItem}
                        onPress={item.onPress}
                        activeOpacity={0.7}
                    >
                        <Ionicons name={item.icon} size={24} color={colors.text} />
                        <Text style={styles.menuItemText}>{item.label}</Text>
                        {item.badge !== undefined && item.badge > 0 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{item.badge}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Footer */}
            <View style={[styles.footer, { paddingBottom: insets.bottom + spacing[4] }]}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={24} color={colors.error} />
                    <Text style={styles.logoutText}>Cerrar Sesión</Text>
                </TouchableOpacity>

                <Text style={styles.version}>YaVoy Rides v1.0.0</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing[5],
        paddingTop: spacing[6],
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...shadows.md,
    },
    avatarImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    userInfo: {
        flex: 1,
        marginLeft: spacing[4],
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[1],
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginLeft: spacing[1],
    },
    menuContainer: {
        flex: 1,
        paddingTop: spacing[2],
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[4],
        paddingHorizontal: spacing[5],
    },
    menuItemText: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        marginLeft: spacing[4],
    },
    badge: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.full,
        paddingHorizontal: spacing[2],
        paddingVertical: 2,
        minWidth: 24,
        alignItems: 'center',
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.white,
    },
    footer: {
        paddingHorizontal: spacing[5],
        paddingTop: spacing[4],
        borderTopWidth: 1,
        borderTopColor: colors.borderLight,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing[3],
    },
    logoutText: {
        fontSize: 16,
        color: colors.error,
        marginLeft: spacing[3],
    },
    version: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: spacing[4],
        textAlign: 'center',
    },
});

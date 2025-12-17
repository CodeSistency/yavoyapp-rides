/**
 * Register Screen
 * 
 * Full-screen registration with name, email, phone, password.
 */

import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, SafeAreaView, ActivityIndicator, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, shadows } from '@/shared/styles';
import { useRegister } from '@/features/auth';

export default function RegisterScreen() {
    const [firstName, setFirstName] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const registerMutation = useRegister();

    const validate = useCallback(() => {
        const newErrors: Record<string, string> = {};

        if (!firstName.trim()) {
            newErrors.firstName = 'El nombre es requerido';
        }

        if (!lastname.trim()) {
            newErrors.lastname = 'El apellido es requerido';
        }

        if (!email.trim()) {
            newErrors.email = 'El correo es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Correo inválido';
        }

        // Phone is optional now
        // if (!phone.trim()) {
        //     newErrors.phone = 'El teléfono es requerido';
        // }

        if (!password) {
            newErrors.password = 'La contraseña es requerida';
        } else if (password.length < 6) {
            newErrors.password = 'Mínimo 6 caracteres';
        }

        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [firstName, lastname, email, phone, password, confirmPassword]);

    const handleRegister = useCallback(async () => {
        if (!validate()) return;

        try {
            console.log('📝 [REGISTER] Submitting registration...', {
                firstName,
                lastname,
                email,
                phone: phone || '(not provided)',
            });
            await registerMutation.mutateAsync({
                firstName,
                lastname,
                email,
                phone: phone || undefined,
                password
            });
            router.replace('/(tabs)');
        } catch (error) {
            console.error('Register error:', error);
            setErrors({ email: 'Este correo ya está registrado' });
        }
    }, [firstName, lastname, email, phone, password, validate, registerMutation]);

    const handleGoToLogin = useCallback(() => {
        router.back();
    }, []);

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity style={styles.backButton} onPress={handleGoToLogin}>
                            <Ionicons name="arrow-back" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <Text style={styles.title}>Crear cuenta</Text>
                        <Text style={styles.subtitle}>Regístrate para comenzar a viajar</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        {/* First Name */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Nombre</Text>
                            <View style={[styles.inputWrapper, errors.firstName && styles.inputError]}>
                                <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Juan"
                                    placeholderTextColor={colors.textMuted}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    autoCapitalize="words"
                                />
                            </View>
                            {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
                        </View>

                        {/* Last Name */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Apellido</Text>
                            <View style={[styles.inputWrapper, errors.lastname && styles.inputError]}>
                                <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Pérez"
                                    placeholderTextColor={colors.textMuted}
                                    value={lastname}
                                    onChangeText={setLastname}
                                    autoCapitalize="words"
                                />
                            </View>
                            {errors.lastname && <Text style={styles.errorText}>{errors.lastname}</Text>}
                        </View>

                        {/* Email */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Correo electrónico</Text>
                            <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                                <Ionicons name="mail-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="tu@correo.com"
                                    placeholderTextColor={colors.textMuted}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                        </View>

                        {/* Phone */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Teléfono (opcional)</Text>
                            <View style={[styles.inputWrapper, errors.phone && styles.inputError]}>
                                <Ionicons name="call-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="+58 424 1234567"
                                    placeholderTextColor={colors.textMuted}
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                />
                            </View>
                            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
                        </View>

                        {/* Password */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Contraseña</Text>
                            <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={20}
                                        color={colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Confirmar contraseña</Text>
                            <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputError]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.textMuted}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showPassword}
                                />
                            </View>
                            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
                        </View>

                        {/* Register Button */}
                        <TouchableOpacity
                            style={[styles.registerButton, registerMutation.isPending && styles.registerButtonDisabled]}
                            onPress={handleRegister}
                            disabled={registerMutation.isPending}
                        >
                            {registerMutation.isPending ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.registerButtonText}>Crear cuenta</Text>
                            )}
                        </TouchableOpacity>

                        {/* API Error */}
                        {registerMutation.isError && (
                            <View style={styles.apiError}>
                                <Ionicons name="alert-circle" size={16} color={colors.error} />
                                <Text style={styles.apiErrorText}>Error al registrar. Intenta de nuevo.</Text>
                            </View>
                        )}
                    </View>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>¿Ya tienes cuenta?</Text>
                        <TouchableOpacity onPress={handleGoToLogin}>
                            <Text style={styles.loginLink}>Inicia sesión</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: spacing[6],
    },
    header: {
        marginBottom: spacing[8],
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surfaceSecondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing[4],
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.text,
        marginBottom: spacing[2],
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    form: {
        marginBottom: spacing[6],
    },
    inputContainer: {
        marginBottom: spacing[4],
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
        marginBottom: spacing[2],
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing[4],
        borderWidth: 1,
        borderColor: 'transparent',
    },
    inputError: {
        borderColor: colors.error,
    },
    inputIcon: {
        marginRight: spacing[2],
    },
    input: {
        flex: 1,
        paddingVertical: spacing[4],
        fontSize: 16,
        color: colors.text,
    },
    errorText: {
        fontSize: 12,
        color: colors.error,
        marginTop: spacing[1],
    },
    registerButton: {
        backgroundColor: colors.primary,
        borderRadius: borderRadius.lg,
        paddingVertical: spacing[4],
        alignItems: 'center',
        marginTop: spacing[4],
        ...shadows.md,
    },
    registerButtonDisabled: {
        opacity: 0.7,
    },
    registerButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
    },
    apiError: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing[4],
    },
    apiErrorText: {
        fontSize: 14,
        color: colors.error,
        marginLeft: spacing[2],
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    loginLink: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
        marginLeft: spacing[1],
    },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_URL_DEV, API_URL_PROD } from '@env';
import type { ResetPasswordScreenNavigationProp, ResetPasswordScreenRouteProp } from '../navigation/types';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;
const COLORS = { primary: '#3b82f6', background: '#f4f7fc', white: '#ffffff', textPrimary: '#1f2937', textSecondary: '#6b7280' };

const ResetPasswordScreen = () => {
    const navigation = useNavigation<ResetPasswordScreenNavigationProp>();
    const route = useRoute<ResetPasswordScreenRouteProp>();
    const email = route.params?.email;

    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleResetPassword = async () => {
        if (!code || !newPassword || !confirmPassword) {
            return Alert.alert("Campos requeridos", "Por favor, completa todos los campos.");
        }
        if (newPassword.length < 6) {
            return Alert.alert("Contraseña débil", "Tu nueva contraseña debe tener al menos 6 caracteres.");
        }
        if (newPassword !== confirmPassword) {
            return Alert.alert("Error", "Las contraseñas no coinciden.");
        }
        
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code, newPassword }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Ocurrió un error.");
            }
            
            Alert.alert(
                "Éxito",
                data.message,
                [{ text: "OK", onPress: () => navigation.navigate('Login') }]
            );
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardView}>
                <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <Text style={styles.title}>Restablecer Contraseña</Text>
                        <Text style={styles.subtitle}>Ingresa el código que recibiste y tu nueva contraseña.</Text>
                    </View>
                    
                    <TextInput 
                        style={styles.input} 
                        placeholder="Código de 6 dígitos" 
                        value={code} 
                        onChangeText={setCode} 
                        keyboardType="number-pad" 
                        maxLength={6} 
                    />
                    <TextInput 
                        style={styles.input} 
                        placeholder="Nueva Contraseña" 
                        value={newPassword} 
                        onChangeText={setNewPassword} 
                        secureTextEntry 
                    />
                    <TextInput 
                        style={styles.input} 
                        placeholder="Confirmar Nueva Contraseña" 
                        value={confirmPassword} 
                        onChangeText={setConfirmPassword} 
                        secureTextEntry 
                    />

                    <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={isLoading}>
                        {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Restablecer Contraseña</Text>}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    keyboardView: { flex: 1, justifyContent: 'center' },
    backButton: { position: 'absolute', top: 20, left: 10, padding: 10, zIndex: 10 },
    header: { alignItems: 'center', marginBottom: 40, paddingHorizontal: 20 },
    title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textPrimary, marginTop: 20, textAlign: 'center' },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center' },
    input: { backgroundColor: COLORS.white, marginHorizontal: 20, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 15, fontSize: 16, borderWidth: 1, borderColor: '#ddd', marginBottom: 15 },
    button: { backgroundColor: COLORS.primary, margin: 20, padding: 18, borderRadius: 15, alignItems: 'center', elevation: 3 },
    buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' }
});

export default ResetPasswordScreen;
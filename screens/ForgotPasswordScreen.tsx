import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TextInput, 
    TouchableOpacity, 
    Alert, 
    ActivityIndicator, 
    KeyboardAvoidingView, 
    Platform 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_URL_DEV, API_URL_PROD } from '@env';
import type { ForgotPasswordScreenNavigationProp } from '../navigation/types';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    white: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
};

const ForgotPasswordScreen = () => {
    const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRequestCode = async () => {
        if (!email.includes('@')) {
            return Alert.alert("Email inválido", "Por favor, ingresa una dirección de correo válida.");
        }
        
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            
            const data = await response.json();

            // Aunque el backend no devuelva error si el email no existe,
            // verificamos el status por si hay otro tipo de error de servidor (ej. 500)
            if (!response.ok) {
                throw new Error(data.message || "Ocurrió un error en el servidor.");
            }
            
            // Simulamos la recepción del código por email
            Alert.alert(
                "Código Enviado",
                `Para desarrollo: Tu código de reseteo es ${data.resetCode}. En producción, esto llegaría a tu email.`,
                [{ text: "OK", onPress: () => navigation.navigate('ResetPassword', { email }) }]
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
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
                </TouchableOpacity>

                <View style={styles.header}>
                    <Icon name="lock-reset" size={60} color={COLORS.primary} />
                    <Text style={styles.title}>Recuperar Contraseña</Text>
                    <Text style={styles.subtitle}>Ingresa tu email para recibir un código de recuperación.</Text>
                </View>

                <TextInput
                    style={styles.input}
                    placeholder="Correo electrónico (Gmail)"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TouchableOpacity style={styles.button} onPress={handleRequestCode} disabled={isLoading}>
                    {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Enviar Código</Text>}
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    keyboardView: { flex: 1, justifyContent: 'center', padding: 20 },
    backButton: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 20, left: 10, padding: 10, zIndex: 10 },
    header: { alignItems: 'center', marginBottom: 40 },
    title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textPrimary, marginTop: 20, textAlign: 'center' },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
    input: { backgroundColor: COLORS.white, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 15, fontSize: 16, borderWidth: 1, borderColor: '#ddd', marginBottom: 20 },
    button: { backgroundColor: COLORS.primary, width: '100%', padding: 18, borderRadius: 15, alignItems: 'center', elevation: 3 },
    buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' }
});

export default ForgotPasswordScreen;
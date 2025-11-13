import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TextInput, 
    TouchableOpacity, 
    KeyboardAvoidingView, 
    Platform,
    Alert,
    ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';
import type { LoginScreenNavigationProp } from '../navigation/types';

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    card: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    white: '#ffffff',
};

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const LoginScreen = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
        Alert.alert("Campos incompletos", "Por favor, ingresa tu correo y contraseña.");
        return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);
        
        const data = await response.json();

        if (!response.ok) {
            Alert.alert("Error de inicio de sesión", data.message || "Ocurrió un error.");
        } else {
            console.log("Login exitoso. Token recibido:", data.token);
            
            // CAMBIO CLAVE: Usamos 'data.user.email' que el backend nos envía (que mapea a 'gmail').
            await Keychain.setGenericPassword(data.user.email, data.token);
            
            console.log("CONFIRMACIÓN: El token fue guardado en el Keychain.");
            navigation.replace('CardSelection');
        }

    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            Alert.alert("Error de Conexión", "El servidor tardó demasiado en responder. Revisa tu conexión a internet.");
        } else {
            Alert.alert("Error de Conexión", "No se pudo conectar con el servidor. Verifica tu red Wi-Fi y que el servidor backend esté corriendo.");
        }
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
            <Icon name="gift" size={60} color={COLORS.primary} />
            <Text style={styles.title}>¡Bienvenido!</Text>
            <Text style={styles.subtitle}>Ingresa para ver tus regalos y sorpresas.</Text>
        </View>
        <View style={styles.inputContainer}>
            <TextInput
                style={styles.input}
                placeholder="Correo electrónico (Gmail)"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
        </View>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.loginButtonText}>Ingresar</Text>}
        </TouchableOpacity>
         {/* <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                    <Text style={styles.forgotPassword}>¿Olvidaste tu contraseña?</Text>
                </TouchableOpacity> */}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    keyboardView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    header: { alignItems: 'center', marginBottom: 40 },
    title: { fontSize: 32, fontWeight: 'bold', color: COLORS.textPrimary, marginTop: 20 },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center' },
    inputContainer: { width: '100%', marginBottom: 20 },
    input: { backgroundColor: COLORS.white, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 15, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
    loginButton: { backgroundColor: COLORS.primary, width: '100%', padding: 18, borderRadius: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
    loginButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
    forgotPassword: { color: COLORS.primary, marginTop: 20, fontWeight: '600' }
});

export default LoginScreen;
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
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';

import type { RechargeAmountScreenNavigationProp, RechargeAmountRouteProp } from '../navigation/types';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = { 
    primary: '#3b82f6', 
    background: '#f4f7fc', 
    white: '#ffffff', 
    textPrimary: '#1f2937', 
    textSecondary: '#6b7280',
    green: '#22c55e',
};

const RechargeAmountScreen = () => {
    const navigation = useNavigation<RechargeAmountScreenNavigationProp>();
    const route = useRoute<RechargeAmountRouteProp>();
    const { cardId } = route.params;

    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Nuevo estado para el indicador de carga

    // CAMBIO CLAVE: Esta función ahora procesa la recarga directamente
    const handleRecharge = async () => {
        const rechargeAmount = parseInt(amount, 10);
        if (isNaN(rechargeAmount) || rechargeAmount <= 0) {
            return Alert.alert("Monto inválido", "Por favor, ingresa un monto mayor a cero.");
        }
        
        setIsLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // Timeout de 10 segundos

        try {
            const credentials = await Keychain.getGenericPassword();
            if (!credentials) throw new Error("Sesión no válida. Por favor, inicia sesión de nuevo.");
            
            const token = credentials.password;

            const response = await fetch(`${API_URL}/api/cards/recharge`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ cardId, amount: rechargeAmount }),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "No se pudo procesar la recarga.");
            }

            Alert.alert(
                "¡Recarga Exitosa!",
                `Se han añadido $${rechargeAmount.toLocaleString('es-CL')} a tu tarjeta. Tu nuevo saldo es $${data.newBalance.toLocaleString('es-CL')}.`,
                // Al presionar OK, volvemos a la lista de tarjetas para ver el saldo actualizado
                [{ text: "OK", onPress: () => navigation.navigate('CardSelection') }]
            );

        } catch (error: any) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                Alert.alert("Error de Conexión", "El servidor tardó demasiado en responder.");
            } else {
                Alert.alert("Error en la Recarga", error.message);
            }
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
                    <Icon name="cash-plus" size={80} color={COLORS.primary} />
                    <Text style={styles.title}>Recargar Saldo</Text>
                    <Text style={styles.subtitle}>Ingresa el monto que deseas agregar a tu Gift Card.</Text>
                </View>

                <View style={styles.inputWrapper}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0"
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="number-pad"
                        autoFocus={true}
                    />
                </View>

                {/* El botón ahora se llama "Recargar" y muestra un indicador de carga */}
                <TouchableOpacity style={styles.button} onPress={handleRecharge} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.buttonText}>Recargar Saldo</Text>
                    )}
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
    title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textPrimary, marginTop: 20 },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center' },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
    currencySymbol: { fontSize: 48, color: COLORS.textSecondary, marginRight: 10 },
    input: { flex: 1, fontSize: 48, fontWeight: 'bold', color: COLORS.textPrimary, borderBottomWidth: 2, borderBottomColor: COLORS.primary, paddingVertical: 10 },
    button: { backgroundColor: COLORS.green, width: '100%', padding: 18, borderRadius: 15, alignItems: 'center', elevation: 3 },
    buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' }
});

export default RechargeAmountScreen;
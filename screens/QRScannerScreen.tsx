import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';
import type { QrScannerScreenNavigationProp, QrScannerScreenRouteProp } from '../navigation/types';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;
const COLORS = { primary: '#3b82f6', background: '#f4f7fc', white: '#ffffff', textPrimary: '#1f2937', textSecondary: '#6b7280' };

const QrScannerScreen = () => {
    const navigation = useNavigation<QrScannerScreenNavigationProp>();
    const route = useRoute<QrScannerScreenRouteProp>();
    const { cardId } = route.params;

    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handlePayment = async () => {
        const paymentAmount = parseInt(amount, 10);
        if (isNaN(paymentAmount) || paymentAmount <= 0) {
            return Alert.alert("Monto inválido", "Por favor, ingresa un número mayor a cero.");
        }

        setIsLoading(true);
        try {
            const credentials = await Keychain.getGenericPassword();
            if (!credentials) throw new Error("Sesión no válida.");
            
            const token = credentials.password;
            const response = await fetch(`${API_URL}/api/cards/redeem`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    cardId,
                    amount: paymentAmount,
                    description: 'Pago en Terminal Simulado',
                }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "No se pudo procesar el pago.");

            Alert.alert(
                "Pago Exitoso",
                `Se han descontado $${paymentAmount.toLocaleString('es-CL')}. Tu nuevo saldo es $${data.newBalance.toLocaleString('es-CL')}.`,
                [{ text: "OK", onPress: () => navigation.navigate('CardSelection') }]
            );
        } catch (error: any) {
            Alert.alert("Error en el Pago", error.message);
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
                    <Icon name="credit-card-scan-outline" size={80} color={COLORS.primary} />
                    <Text style={styles.title}>Terminal de Pago</Text>
                    <Text style={styles.subtitle}>Ingresa el monto a pagar con tu Gift Card.</Text>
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

                <TouchableOpacity style={styles.button} onPress={handlePayment} disabled={isLoading}>
                    {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Realizar Pago</Text>}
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
    button: { backgroundColor: '#22c55e', width: '100%', padding: 18, borderRadius: 15, alignItems: 'center', elevation: 3 },
    buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' }
});

export default QrScannerScreen;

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
    Platform,
    ScrollView
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';

import type { PaymentScreenNavigationProp, PaymentScreenRouteProp } from '../navigation/types';
import { useCart } from '../context/CartContext'; // Lo mantenemos por si implementas la compra en el futuro

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    white: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    green: '#22c55e',
    disabled: '#d1d5db',
    darkCard: '#1f2937'
};

const PaymentScreen = () => {
  const navigation = useNavigation<PaymentScreenNavigationProp>();
  const route = useRoute<PaymentScreenRouteProp>();
  const { clearCart } = useCart();
  const { cardId, amount, fromCart } = route.params;

  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'debit'>('credit');
  const [cardInfo, setCardInfo] = useState({ number: '', name: '', expiry: '', cvc: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTextChange = (field: keyof typeof cardInfo, value: string) => {
    let formattedValue = value;
    if (field === 'number') {
        formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    }
    if (field === 'expiry') {
        formattedValue = value.replace(/\//g, '').replace(/(\d{2})/, '$1/').slice(0, 5);
    }
    setCardInfo(prev => ({ ...prev, [field]: formattedValue }));
  };

  const handlePayment = async () => {
    if (!cardInfo.number || !cardInfo.name || !cardInfo.expiry || !cardInfo.cvc) {
        Alert.alert("Campos incompletos", "Por favor, completa todos los datos de la tarjeta.");
        return;
    }
    
    setIsProcessing(true);
    try {
        const credentials = await Keychain.getGenericPassword();
        if (!credentials) throw new Error("Sesión no válida. Por favor, inicia sesión de nuevo.");
        const token = credentials.password;
        
        let endpoint = '';
        let body = {};
        
        // Lógica para decidir qué endpoint del backend llamar
        if (cardId) {
            // Es una RECARGA de una tarjeta existente
            endpoint = `${API_URL}/api/cards/recharge`;
            body = { cardId, amount };
        } else if (fromCart) {
            // Es una COMPRA de tarjetas nuevas desde el carrito
            // TODO: Implementar el endpoint '/api/orders/create-from-cart' en el backend.
            // Por ahora, mostraremos una alerta y vaciaremos el carrito para simular el éxito.
            console.log("Simulando compra desde el carrito...");
            clearCart();
            Alert.alert(
                "¡Compra Exitosa!", 
                `Tu compra por $${amount.toLocaleString('es-CL')} ha sido procesada. Las GiftCards serán enviadas.`,
                [{ text: "OK", onPress: () => navigation.navigate('CardSelection') }]
            );
            setIsProcessing(false);
            return; // Salimos de la función aquí
        } else {
            throw new Error("Acción de pago no reconocida.");
        }

        // Realizamos la petición al backend para la RECARGA
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "No se pudo procesar la transacción.");

        Alert.alert(
            "Transacción Exitosa",
            data.message,
            [{ text: "OK", onPress: () => navigation.navigate('CardSelection') }]
        );

    } catch (error: any) {
        Alert.alert("Error", error.message);
    } finally {
        setIsProcessing(false);
    }
  };

  const canPay = cardInfo.number.length > 18 && cardInfo.name && cardInfo.expiry.length === 5 && cardInfo.cvc.length === 3;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => !isProcessing && navigation.goBack()} style={styles.backButton}>
              <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Realizar Pago</Text>
            <View style={{ width: 48 }} /> 
          </View>
          
          <View style={styles.cardPreview}>
              <Icon name="integrated-circuit-chip" size={40} color="#f59e0b" style={styles.cardChip} />
              <Text style={styles.cardNumberPreview}>{cardInfo.number || '•••• •••• •••• ••••'}</Text>
              <View style={styles.cardDetailsRow}>
                  <View style={{ flex: 2 }}>
                    <Text style={styles.cardHolderLabel}>Titular</Text>
                    <Text style={styles.cardHolderName} numberOfLines={1}>{cardInfo.name || 'NOMBRE APELLIDO'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardHolderLabel}>Vence</Text>
                    <Text style={styles.cardHolderName}>{cardInfo.expiry || 'MM/AA'}</Text>
                  </View>
              </View>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Método de Pago</Text>
            <View style={styles.toggleContainer}>
                <TouchableOpacity 
                    style={[styles.toggleButton, paymentMethod === 'credit' && styles.toggleButtonActive]}
                    onPress={() => setPaymentMethod('credit')}
                >
                    <Icon name="credit-card-outline" size={20} color={paymentMethod === 'credit' ? COLORS.white : COLORS.primary} />
                    <Text style={[styles.toggleText, paymentMethod === 'credit' && styles.toggleTextActive]}>Crédito</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.toggleButton, paymentMethod === 'debit' && styles.toggleButtonActive]}
                    onPress={() => setPaymentMethod('debit')}
                >
                    <Icon name="credit-card-outline" size={20} color={paymentMethod === 'debit' ? COLORS.white : COLORS.primary} />
                    <Text style={[styles.toggleText, paymentMethod === 'debit' && styles.toggleTextActive]}>Débito</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Número de Tarjeta</Text>
            <TextInput style={styles.input} value={cardInfo.number} onChangeText={v => handleTextChange('number', v)} keyboardType="number-pad" maxLength={19} />
            
            <Text style={styles.label}>Nombre del Titular</Text>
            <TextInput style={styles.input} value={cardInfo.name} onChangeText={v => handleTextChange('name', v)} autoCapitalize="words" />
            
            <View style={styles.row}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Vencimiento (MM/AA)</Text>
                    <TextInput style={styles.input} value={cardInfo.expiry} onChangeText={v => handleTextChange('expiry', v)} keyboardType="number-pad" maxLength={5}/>
                </View>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>CVC</Text>
                    <TextInput style={styles.input} value={cardInfo.cvc} onChangeText={v => handleTextChange('cvc', v)} keyboardType="number-pad" maxLength={3} secureTextEntry />
                </View>
            </View>
          </View>
          
          <View style={styles.footer}>
            <TouchableOpacity 
                style={[styles.payButton, (!canPay || isProcessing) && styles.buttonDisabled]} 
                onPress={handlePayment} 
                disabled={!canPay || isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.payButtonText}>Pagar ${amount.toLocaleString('es-CL')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 10 },
    backButton: { padding: 10 },
    title: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
    cardPreview: { backgroundColor: COLORS.darkCard, borderRadius: 15, padding: 20, marginHorizontal: 20, height: 200, justifyContent: 'space-between', elevation: 10 },
    cardChip: { opacity: 0.8 },
    cardNumberPreview: { color: COLORS.white, fontSize: 22, letterSpacing: 3, fontFamily: 'monospace' },
    cardDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    cardHolderLabel: { color: '#9ca3af', fontSize: 12, textTransform: 'uppercase' },
    cardHolderName: { color: COLORS.white, fontSize: 16, fontWeight: '600', marginTop: 4 },
    form: { paddingHorizontal: 20, flex: 1 },
    label: { color: COLORS.textSecondary, marginBottom: 8, marginTop: 15, fontWeight: '500' },
    input: { backgroundColor: COLORS.white, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', fontSize: 16 },
    row: { flexDirection: 'row', gap: 15 },
    inputGroup: { flex: 1 },
    toggleContainer: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 15,
        overflow: 'hidden',
    },
    toggleButton: {
        flex: 1,
        padding: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    toggleButtonActive: {
        backgroundColor: COLORS.primary,
    },
    toggleText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.primary,
        marginLeft: 8,
    },
    toggleTextActive: {
        color: COLORS.white,
    },
    footer: { padding: 20, justifyContent: 'flex-end' },
    payButton: { backgroundColor: COLORS.green, padding: 18, borderRadius: 15, alignItems: 'center' },
    payButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
    buttonDisabled: { backgroundColor: COLORS.disabled }
});

export default PaymentScreen;
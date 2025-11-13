import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';
import { useCart } from '../context/CartContext';
import type { CartScreenNavigationProp } from '../navigation/types';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    white: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    green: '#22c55e',
    disabled: '#d1d5db',
    danger: '#ef4444',
};

const CartScreen = () => {
    const navigation = useNavigation<CartScreenNavigationProp>();
    const { cartItems, removeFromCart, totalAmount, clearCart } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
//FUNCION PARA FINALIZAR COMPRA A BASE DE DATOS
    const handleCheckout = async () => {
        setIsProcessing(true);
        try {
            const credentials = await Keychain.getGenericPassword();
            if (!credentials) throw new Error("Debes iniciar sesión para comprar.");
            const token = credentials.password;

            const response = await fetch(`${API_URL}/api/orders/create-from-app`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ items: cartItems, totalAmount }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "No se pudo procesar la compra.");
            
            clearCart();
            Alert.alert(
                "¡Compra Exitosa!",
                data.message,
                [{ text: "OK", onPress: () => navigation.navigate('CardSelection') }]
            );
        } catch (error: any) {
            Alert.alert("Error en la Compra", error.message);
        } finally {
            setIsProcessing(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}><Icon name="arrow-left" size={28} color={COLORS.textPrimary} /></TouchableOpacity>
                    <Text style={styles.title}>Mi Carrito</Text>
                    <View style={{ width: 48 }} />
                </View>
                <View style={styles.emptyContainer}>
                    <Icon name="cart-remove" size={80} color={COLORS.disabled} />
                    <Text style={styles.emptyText}>Tu carrito está vacío.</Text>
                    <TouchableOpacity style={styles.shopButton} onPress={() => navigation.navigate('Shop')}>
                        <Text style={styles.shopButtonText}>Ir a la Tienda</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}><Icon name="arrow-left" size={28} color={COLORS.textPrimary} /></TouchableOpacity>
                <Text style={styles.title}>Mi Carrito</Text>
                <View style={{ width: 48 }} />
            </View>
            <FlatList
                data={cartItems}
                renderItem={({ item }) => (
                    <View style={styles.cartItem}>
                        <View style={styles.itemInfo}>
                            <Text style={styles.itemName}>{item.design.name}</Text>
                            {item.recipientEmail ? <Text style={styles.itemRecipient}>Para: {item.recipientEmail}</Text> : <Text style={styles.itemRecipient}>Para: Mí</Text>}
                            <Text style={styles.itemAmount}>${item.amount.toLocaleString('es-CL')}</Text>
                        </View>
                        <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                            <Icon name="trash-can-outline" size={24} color={COLORS.danger} />
                        </TouchableOpacity>
                    </View>
                )}
                keyExtractor={item => item.id}
                contentContainerStyle={{ paddingHorizontal: 20 }}
            />
            <View style={styles.footer}>
                <View style={styles.totalContainer}>
                    <Text style={styles.totalText}>Total:</Text>
                    <Text style={styles.totalAmount}>${totalAmount.toLocaleString('es-CL')}</Text>
                </View>
                <TouchableOpacity style={[styles.checkoutButton, isProcessing && styles.buttonDisabled]} onPress={handleCheckout} disabled={isProcessing}>
                    {isProcessing ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.checkoutButtonText}>Finalizar Compra</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 18, color: COLORS.textSecondary, marginTop: 20 },
    shopButton: { backgroundColor: COLORS.primary, paddingVertical: 15, paddingHorizontal: 30, borderRadius: 15, marginTop: 30 },
    shopButtonText: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' },
    cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.white, padding: 20, borderRadius: 15, marginTop: 15 },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
    itemRecipient: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
    itemAmount: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary, marginTop: 8 },
    footer: { padding: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: COLORS.white },
    totalContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    totalText: { fontSize: 18, color: COLORS.textSecondary },
    totalAmount: { fontSize: 24, fontWeight: 'bold', color: COLORS.textPrimary },
    checkoutButton: { backgroundColor: COLORS.green, padding: 18, borderRadius: 15, alignItems: 'center' },
    checkoutButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
    buttonDisabled: { backgroundColor: COLORS.disabled },
});

export default CartScreen;
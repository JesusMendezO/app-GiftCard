import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';

import type { CardMergeScreenNavigationProp } from '../navigation/types';
import type { GiftCard } from '../types/data';

const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    card: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    white: '#ffffff',
    green: '#22c55e',
    disabled: '#d1d5db',
};

// --- Componente para un item de tarjeta seleccionable (ACTUALIZADO) ---
const SelectableCardItem = ({ item, isSelected, onSelect }: { item: GiftCard, isSelected: boolean, onSelect: () => void }) => (
    <TouchableOpacity 
        style={[styles.cardItem, isSelected && styles.cardItemSelected]} 
        onPress={onSelect}
        activeOpacity={0.7}
    >
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
            {isSelected && <Icon name="check-bold" size={18} color={COLORS.white} />}
        </View>
        <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{item.empresa || `Tarjeta #${item.id}`}</Text>
            <Text style={styles.cardGiver}>Código: {item.codigo}</Text>
        </View>
        <Text style={styles.cardBalance}>${item.saldo_actual.toLocaleString('es-CL')}</Text>
    </TouchableOpacity>
);


const CardMergeScreen = () => {
    const navigation = useNavigation<CardMergeScreenNavigationProp>();
    const [availableCards, setAvailableCards] = useState<GiftCard[]>([]);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMerging, setIsMerging] = useState(false);

    // Carga las tarjetas del usuario desde el backend cada vez que la pantalla se muestra
    useFocusEffect(
        useCallback(() => {
            const fetchUserCards = async () => {
                setIsLoading(true);
                try {
                    const credentials = await Keychain.getGenericPassword();
                    if (!credentials) throw new Error("No hay sesión activa.");
                    
                    const token = credentials.password;
                    const response = await fetch(`${API_URL}/api/cards/my-cards`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    
                    if (!response.ok) throw new Error("No se pudieron cargar las tarjetas.");
                    
                    const data: GiftCard[] = await response.json();
                    setAvailableCards(data);
                } catch (error: any) {
                    Alert.alert("Error", error.message);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchUserCards();
        }, [])
    );

    const toggleSelection = (cardId: number) => {
        const id = String(cardId);
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleMerge = async () => {
        if (selectedIds.length < 2) return;
        
        setIsMerging(true);
        try {
            const credentials = await Keychain.getGenericPassword();
            if (!credentials) throw new Error("No hay sesión activa.");
            const token = credentials.password;
            
                    const requestUrl = `${API_URL}/api/cards/merge`;
                    const requestBody = { cardIds: selectedIds };

                    // --- LOGS DE FRONTEND ---
                    console.log('--- INICIANDO PETICIÓN DE FUSIÓN (FRONTEND) ---');
                    console.log('Enviando a URL:', requestUrl);
                    console.log('IDs de tarjetas seleccionadas:', selectedIds);
                    console.log('Cuerpo (Body) de la petición:', JSON.stringify(requestBody));
                    console.log('Usando Token que empieza con:', `Bearer ${token.substring(0, 30)}...`);
            const response = await fetch(`${API_URL}/api/cards/merge`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ cardIds: selectedIds }),
            });

            const data = await response.json();
             // --- LOGS DE RESPUESTA ---
            console.log('Respuesta del servidor - Status:', response.status);
            console.log('Respuesta completa del servidor (data):', data);
            if (!response.ok) {
                throw new Error(data.message || "Error al fusionar las tarjetas.");
            }
            
            Alert.alert("¡Fusión Exitosa!", data.message);
            navigation.goBack(); // Volvemos a la pantalla anterior (CardSelectionScreen)

        } catch (error: any) {
            console.error('Error capturado en handleMerge (Frontend):', error.message);
            Alert.alert("Error", error.message);
        } finally {
            setIsMerging(false);
        }
    };
    
    // Calcula el balance total usando el nombre de campo correcto 'saldo_actual'
    const totalSelectedBalance = useMemo(() => 
        availableCards
            .filter(card => selectedIds.includes(String(card.id)))
            .reduce((sum, card) => sum + card.saldo_actual, 0),
        [selectedIds, availableCards]
    );

    const canMerge = selectedIds.length >= 2;

    if (isLoading) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Combinar Tarjetas</Text>
                <View style={{ width: 48 }} /> 
            </View>
            <Text style={styles.subtitle}>Selecciona 2 o más tarjetas para fusionar sus saldos en una sola.</Text>

            <FlatList
                data={availableCards}
                renderItem={({ item }) => (
                    <SelectableCardItem
                        item={item}
                        isSelected={selectedIds.includes(String(item.id))}
                        onSelect={() => toggleSelection(item.id)}
                    />
                )}
                keyExtractor={item => String(item.id)}
                contentContainerStyle={{ paddingHorizontal: 20 }}
            />

            <View style={styles.footer}>
                <View style={styles.summary}>
                    <Text style={styles.summaryText}>Nuevo Saldo Total:</Text>
                    <Text style={styles.summaryBalance}>${totalSelectedBalance.toLocaleString('es-CL')}</Text>
                </View>
                <TouchableOpacity 
                    style={[styles.mergeButton, (!canMerge || isMerging) && styles.buttonDisabled]}
                    onPress={handleMerge}
                    disabled={!canMerge || isMerging}
                >
                    {isMerging ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <>
                            <Icon name="set-merge" size={22} color={COLORS.white} />
                            <Text style={styles.mergeButtonText}>Combinar {selectedIds.length} Tarjetas</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 10 },
    backButton: { padding: 10 },
    title: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, paddingHorizontal: 20, marginBottom: 15, textAlign: 'center' },
    cardItem: { backgroundColor: COLORS.white, padding: 20, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 15, borderWidth: 2, borderColor: 'transparent', shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    cardItemSelected: { borderColor: COLORS.primary, backgroundColor: `${COLORS.primary}1A` },
    checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.disabled, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    checkboxSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    cardInfo: { flex: 1 },
    cardTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
    cardGiver: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
    cardBalance: { fontSize: 16, fontWeight: 'bold', color: COLORS.textPrimary },
    footer: { padding: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: COLORS.white },
    summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    summaryText: { fontSize: 16, color: COLORS.textSecondary },
    summaryBalance: { fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary },
    mergeButton: { backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 15, height: 60 },
    mergeButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
    buttonDisabled: { backgroundColor: COLORS.disabled }
});

export default CardMergeScreen;
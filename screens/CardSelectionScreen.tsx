import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';

import type { CardSelectionScreenNavigationProp } from '../navigation/types';
import type { GiftCard } from '../types/data';

// --- Configuración de la API ---
const API_URL = __DEV__ ? API_URL_DEV : API_URL_PROD;

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    card: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    white: '#ffffff',

};

// --- Componente CardItem (sin cambios) ---
const CardItem = ({ item, onPress }: { item: GiftCard, onPress: () => void }) => (
    <TouchableOpacity style={styles.cardItem} onPress={onPress} activeOpacity={0.7}>
        <View>
            <Text style={styles.cardTitle}>{item.empresa || `Tarjeta #${item.id}`}</Text>
            <Text style={styles.cardGiver}>Código: {item.codigo}</Text>
        </View>
        <Text style={styles.cardBalance}>${item.saldo_actual.toLocaleString('es-CL')}</Text>
    </TouchableOpacity>
);


const CardSelectionScreen = () => {
  const navigation = useNavigation<CardSelectionScreenNavigationProp>();
  const [cards, setCards] = useState<GiftCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      const fetchUserCards = async () => {
        setIsLoading(true);
        setError('');
        
        // Creamos un controlador para el timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 segundos

        try {
            console.log("Iniciando carga de tarjetas...");
            const credentials = await Keychain.getGenericPassword();
            console.log("Credenciales obtenidas:", credentials ? 'Sí' : 'No');

            if (!credentials) {
                throw new Error("No se encontraron credenciales. Por favor, inicia sesión de nuevo.");
            }
            
            const token = credentials.password;
            const requestUrl = `${API_URL}/api/cards/my-cards`;
            
            console.log(`Enviando petición a: ${requestUrl}`);
            console.log(`Usando Token: Bearer ${token.substring(0, 30)}...`); // Mostramos solo el inicio del token

            const response = await fetch(requestUrl, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal,
            });

            clearTimeout(timeoutId); // Limpiamos el timeout si hay respuesta
            
            console.log('Respuesta del servidor - Status:', response.status);

            if (!response.ok) {
                // Leemos el mensaje de error del backend si es posible
                const errorData = await response.json().catch(() => ({ message: "No se pudieron cargar tus tarjetas." }));
                throw new Error(errorData.message);
            }
            
            const data: GiftCard[] = await response.json();
            console.log(`Tarjetas recibidas: ${data.length}`);
            setCards(data);

        } catch (err: any) {
            clearTimeout(timeoutId); // Limpiamos también en caso de error
            
            if (err.name === 'AbortError') {
                setError("El servidor tardó demasiado en responder.");
            } else {
                setError(err.message || 'Ocurrió un error.');
            }
            console.error("Error en fetchUserCards:", err);
        } finally {
            setIsLoading(false);
        }
      };

      fetchUserCards();
    }, [])
  );

  // Renderizado condicional basado en el estado
  const renderContent = () => {
    if (isLoading) {
        return <ActivityIndicator size="large" color={COLORS.primary} style={styles.centered} />;
    }
    if (error) {
        return (
            <View style={styles.centered}>
                <Icon name="alert-circle-outline" size={48} color="#ef4444" />
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }
    return (
        <FlatList
            data={cards}
            renderItem={({ item }) => (
                <CardItem 
                    item={item} 
                    // Mapeamos los nombres de la BD a los de la app
                    onPress={() => navigation.navigate('Home', { cardId: String(item.id) })}
                />
            )}
            keyExtractor={item => String(item.id)}
            ListEmptyComponent={() => (
                <View style={styles.centered}>
                    <Icon name="credit-card-off-outline" size={48} color={COLORS.textSecondary} style={{ opacity: 0.5 }}/>
                    <Text style={styles.emptyText}>No tienes GiftCards disponibles.</Text>
                </View>
            )}
            contentContainerStyle={{ paddingHorizontal: 20, flexGrow: 1 }}
        />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
        <View style={styles.header}>
            <Text style={styles.title}>Mis GiftCards</Text>
            <Text style={styles.subtitle}>Selecciona una tarjeta para ver sus detalles</Text>
        </View>

        {renderContent()}

        <View style={styles.footerActions}>
            <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => navigation.navigate('CardMerge')}
            >
                <Icon name="set-merge" size={22} color={COLORS.primary} />
                <Text style={styles.actionButtonText}>Combinar Tarjetas</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => navigation.navigate('Shop')}
            >
                <Icon name="credit-card-plus-outline" size={22} color={COLORS.primary} />
                <Text style={styles.actionButtonText}>Comprar GiftCard</Text>
            </TouchableOpacity>
        </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 28, fontWeight: 'bold', color: COLORS.textPrimary },
    subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 4 },
    cardItem: {
        backgroundColor: COLORS.white,
        padding: 20,
        borderRadius: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    cardTitle: { fontSize: 18, fontWeight: '600', color: COLORS.textPrimary },
    cardGiver: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
    cardBalance: { fontSize: 20, fontWeight: 'bold', color: COLORS.primary },
    footerActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 12,
        paddingBottom: 24,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        backgroundColor: COLORS.white,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        backgroundColor: `${COLORS.primary}15`
    },
    actionButtonText: {
        marginLeft: 10,
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
    }, 
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginTop: 16,
        textAlign: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#b91c1c',
        marginTop: 16,
        textAlign: 'center',
        fontWeight: '500',
    }
});

export default CardSelectionScreen;
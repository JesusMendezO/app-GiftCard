import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useCart } from '../context/CartContext';
import type { ShopScreenNavigationProp } from '../navigation/types';
import type { CardDesign } from '../types/data';

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    white: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
};

// Diseños de tarjeta genéricos, definidos en el frontend
const cardDesigns: CardDesign[] = [
    { id: '1', name: 'Regalo Genérico', icon: 'gift', gradient: ['#6D5BBA', '#8D58BF'] },
    { id: '2', name: 'Feliz Cumpleaños', icon: 'cake-variant', gradient: ['#F7B801', '#F18701'] },
    { id: '3', name: 'Agradecimiento', icon: 'heart', gradient: ['#F54EA2', '#FF7676'] },
    { id: '4', name: 'Logro Desbloqueado', icon: 'trophy', gradient: ['#11998e', '#38ef7d'] },
];

const ShopScreen = () => {
    const navigation = useNavigation<ShopScreenNavigationProp>();
    const { cartItems } = useCart();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Tienda de Regalos</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartButton}>
                    <Icon name="cart-outline" size={28} color={COLORS.textPrimary} />
                    {cartItems.length > 0 && (
                        <View style={styles.cartBadge}>
                            <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            <FlatList
                data={cardDesigns}
                renderItem={({ item }) => (
                    <TouchableOpacity onPress={() => navigation.navigate('CardConfig', { design: item })}>
                        <LinearGradient colors={item.gradient} style={styles.cardItem}>
                            <Icon name={item.icon} size={40} color="white" />
                            <Text style={styles.cardName}>{item.name}</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={styles.listContainer}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    backButton: { padding: 10 },
    title: { fontSize: 22, fontWeight: 'bold', color: COLORS.textPrimary },
    cartButton: { padding: 10 },
    cartBadge: {
        position: 'absolute',
        right: 5,
        top: 5,
        backgroundColor: '#ef4444',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cartBadgeText: { color: COLORS.white, fontSize: 12, fontWeight: 'bold' },
    listContainer: { paddingHorizontal: 10 },
    cardItem: {
        flex: 1,
        margin: 10,
        height: 150,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        elevation: 5,
    },
    cardName: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 10,
        textAlign: 'center',
    },
});

export default ShopScreen;
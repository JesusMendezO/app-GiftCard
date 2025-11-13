import React, { useState } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    SafeAreaView, 
    TextInput, 
    TouchableOpacity, 
    Alert, 
    ScrollView, 
    KeyboardAvoidingView, 
    Platform 
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useCart } from '../context/CartContext';
import type { CardConfigScreenNavigationProp, CardConfigRouteProp } from '../navigation/types';
import type { CartItem, CardDesign } from '../types/data';

const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    white: '#ffffff',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
};

const CardConfigScreen = () => {
    const navigation = useNavigation<CardConfigScreenNavigationProp>();
    const route = useRoute<CardConfigRouteProp>();
    // Recibimos el objeto 'design' completo desde ShopScreen
    const { design } = route.params as { design: CardDesign }; 
    const { addToCart } = useCart();

    // Estados del formulario
    const [amount, setAmount] = useState('');
    const [senderName, setSenderName] = useState('');
    const [message, setMessage] = useState('');
    const [recipientType, setRecipientType] = useState<'self' | 'other'>('self');
    const [recipientName, setRecipientName] = useState('');
    const [recipientEmail, setRecipientEmail] = useState('');
    const [recipientPhone, setRecipientPhone] = useState('');

    const handleAddToCart = () => {
        const numericAmount = parseInt(amount, 10);
        const isForOther = recipientType === 'other';

        // Validaciones
        if (isNaN(numericAmount) || numericAmount <= 0) {
            return Alert.alert("Monto inválido", "Por favor, ingresa un monto válido para la Gift Card (*).");
        }
        if (!senderName) {
            return Alert.alert("Faltan datos", "Por favor, dinos de parte de quién es el regalo (*).");
        }
        if (isForOther && !recipientName) {
            return Alert.alert("Faltan datos", "Por favor, ingresa el nombre del destinatario (*).");
        }

        const cartItem: Omit<CartItem, 'id'> = {
            design: design, // Usamos el 'design' que recibimos
            amount: numericAmount,
            senderName,
            message,
            recipientName: isForOther ? recipientName : senderName, // Si es para mí, el destinatario soy yo
            isForSomeoneElse: isForOther,
            recipientEmail: isForOther ? recipientEmail : '', // Solo guardamos email si es para otro
            recipientPhone: isForOther ? recipientPhone : '',
        };

        addToCart(cartItem);
        Alert.alert("¡Agregado!", "Tu GiftCard personalizada se ha añadido al carrito.");
        navigation.navigate('Cart'); // Llevamos al usuario directamente al carrito
    };

    if (!design) {
        return (
            <SafeAreaView style={styles.container}><Text>Diseño no encontrado.</Text></SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
                        </TouchableOpacity>
                        <Text style={styles.title}>Personaliza tu Regalo</Text>
                        <View style={{ width: 48 }} /> 
                    </View>
                    
                    <LinearGradient colors={design.gradient} style={styles.cardPreview}>
                        <Icon name={design.icon} size={40} color={COLORS.white} />
                        <Text style={styles.cardPreviewTitle}>{design.name}</Text>
                    </LinearGradient>

                    <View style={styles.form}>
                        <Text style={styles.label}>1. Elige el Monto (*)</Text>
                        <TextInput 
                            style={styles.input} 
                            placeholder="Ej: 10000" 
                            keyboardType="number-pad" 
                            value={amount} 
                            onChangeText={setAmount}
                        />
                        
                        <Text style={styles.label}>2. ¿Para quién es el regalo? (*)</Text>
                        <View style={styles.recipientToggle}>
                            <TouchableOpacity 
                                style={[styles.toggleButton, recipientType === 'self' && styles.toggleButtonActive]}
                                onPress={() => setRecipientType('self')}
                            >
                                <Text style={[styles.toggleText, recipientType === 'self' && styles.toggleTextActive]}>Es para mí</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={[styles.toggleButton, recipientType === 'other' && styles.toggleButtonActive]}
                                onPress={() => setRecipientType('other')}
                            >
                                <Text style={[styles.toggleText, recipientType === 'other' && styles.toggleTextActive]}>Es para otra persona</Text>
                            </TouchableOpacity>
                        </View>
                        
                        {recipientType === 'other' && (
                            <View style={styles.recipientForm}>
                                <Text style={styles.label}>Nombre Completo del Destinatario (*)</Text>
                                <TextInput style={styles.input} placeholder="John Doe" value={recipientName} onChangeText={setRecipientName} />
                                
                                <Text style={styles.label}>Correo del Destinatario (Opcional)</Text>
                                <TextInput style={styles.input} placeholder="john.doe@email.com" keyboardType="email-address" autoCapitalize="none" value={recipientEmail} onChangeText={setRecipientEmail} />
                                
                                <Text style={styles.label}>Teléfono del Destinatario (Opcional)</Text>
                                <TextInput style={styles.input} placeholder="+56 9 1234 5678" keyboardType="phone-pad" value={recipientPhone} onChangeText={setRecipientPhone} />
                            </View>
                        )}
                        
                        <Text style={styles.label}>3. ¿De parte de quién? (*)</Text>
                        <TextInput style={styles.input} placeholder="Tu Nombre" value={senderName} onChangeText={setSenderName} />
                        
                        <Text style={styles.label}>4. Mensaje (Opcional)</Text>
                        <TextInput style={[styles.input, styles.textArea]} placeholder="¡Felicidades!" multiline value={message} onChangeText={setMessage} />

                        <TouchableOpacity style={styles.addButton} onPress={handleAddToCart}>
                            <Icon name="cart-plus" size={22} color={COLORS.white} />
                            <Text style={styles.addButtonText}>Agregar al Carrito</Text>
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
    cardPreview: { margin: 20, height: 180, borderRadius: 20, justifyContent: 'center', alignItems: 'center', padding: 15, elevation: 8 },
    cardPreviewTitle: { color: COLORS.white, fontSize: 24, fontWeight: 'bold', marginTop: 15, textAlign: 'center' },
    form: { paddingHorizontal: 20, paddingBottom: 40 },
    label: { color: COLORS.textSecondary, marginBottom: 8, marginTop: 15, fontSize: 16, fontWeight: '500' },
    input: { backgroundColor: COLORS.white, paddingVertical: 12, paddingHorizontal: 15, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', fontSize: 16 },
    textArea: { height: 100, textAlignVertical: 'top' },
    addButton: { backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 15, marginTop: 30, elevation: 5 },
    addButtonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
    recipientToggle: { flexDirection: 'row', borderWidth: 1, borderColor: '#ccc', borderRadius: 15, overflow: 'hidden' },
    toggleButton: { flex: 1, padding: 15, alignItems: 'center' },
    toggleButtonActive: { backgroundColor: COLORS.primary },
    toggleText: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
    toggleTextActive: { color: COLORS.white },
    recipientForm: { marginTop: 15, padding: 20, backgroundColor: `${COLORS.primary}10`, borderRadius: 10 }
});

export default CardConfigScreen;
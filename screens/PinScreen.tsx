import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// --- Tipos de Navegación ---
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';

const CORRECT_PIN = '1234'; // En una app real, este PIN estaría asociado al usuario

// --- Paleta de Colores (para consistencia) ---
const COLORS = {
    primary: '#3b82f6',
    background: '#f4f7fc',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    white: '#ffffff',
};

// Definimos el tipo para los parámetros que esta pantalla recibe
type PinScreenRouteProp = RouteProp<RootStackParamList, 'Pin'>;

const PinScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<PinScreenRouteProp>();

  // Obtenemos las "instrucciones" de la pantalla que nos llamó.
  // Ejemplo: { onSuccessRoute: 'Payment', params: { amount: 5000 } }
  const { onSuccessRoute, params } = route.params;

  const [pin, setPin] = useState('');

  // Este efecto se activa cada vez que el PIN cambia
  useEffect(() => {
    // Cuando el usuario ha ingresado los 4 dígitos...
    if (pin.length === 4) {
      if (pin === CORRECT_PIN) {
        // ¡Éxito! Navegamos a la pantalla de destino con sus parámetros.
        // Usamos StackActions.replace para que el usuario no pueda volver a la pantalla de PIN.
        navigation.dispatch(StackActions.replace(onSuccessRoute, params));
      } else {
        Alert.alert('PIN incorrecto', 'Inténtalo de nuevo.');
        setPin(''); // Reseteamos el PIN
      }
    }
  }, [pin, navigation, onSuccessRoute, params]);

  const handlePress = (num: number) => {
    if (pin.length < 4) {
      setPin(pin + num);
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <SafeAreaView style={styles.container}>
      <Icon name="shield-lock-outline" size={48} color={COLORS.primary} style={{ marginBottom: 20 }}/>
      <Text style={styles.title}>Ingresa tu PIN de Seguridad</Text>
      <View style={styles.dotsContainer}>
        {Array(4).fill(0).map((_, i) => (
          <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
        ))}
      </View>

      <View style={styles.keyboard}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'spacer', 0, 'delete'].map((item) => {
          if (item === 'spacer') return <View key="spacer" style={styles.key} />;
          if (item === 'delete') {
            return (
              <TouchableOpacity key="delete" style={styles.key} onPress={handleDelete}>
                <Icon name="backspace-outline" size={28} color={COLORS.textPrimary} />
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity key={item} style={styles.key} onPress={() => handlePress(item as number)}>
              <Text style={styles.keyText}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
    title: { fontSize: 22, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 30, textAlign: 'center' },
    dotsContainer: { flexDirection: 'row', marginBottom: 60 },
    dot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#e0e0e0', marginHorizontal: 10 },
    dotFilled: { backgroundColor: COLORS.primary },
    keyboard: { flexDirection: 'row', flexWrap: 'wrap', width: '90%', maxWidth: 300 },
    key: { width: '33.33%', aspectRatio: 1.5, justifyContent: 'center', alignItems: 'center' },
    keyText: { fontSize: 24, fontWeight: '600', color: COLORS.textPrimary }
});

export default PinScreen;
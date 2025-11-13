import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  SectionList,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Keychain from 'react-native-keychain';
import { API_URL_DEV, API_URL_PROD } from '@env';

// --- Tipos y Datos ---
import type { HomeScreenNavigationProp, HomeScreenRouteProp } from '../navigation/types';
import type { Transaction, Section, GiftCard, Store, GiftCardTransaction } from '../types/data';
import { CITIES, STORES_BY_CITY } from '../data/locationsData';

// --- Componentes Reutilizables ---
// TransactionItem acepta tanto la forma antigua (Transaction) como la forma alineada a la BD (GiftCardTransaction)
const TransactionItem = ({ item }: { item: any }) => {
  // Normalizamos los campos para poder usar uno solo en la UI
  const amountNumber: number = typeof item.amount === 'number' ? item.amount : Number(String(item.amount).replace(/[^0-9-\.]/g, '')) || 0;
  const description = item.description || item.from || item.transaction_type || item.type || 'Movimiento';
  const createdAt = item.created_at ? new Date(item.created_at) : (item.createdAt ? new Date(item.createdAt) : null);

  const isPositive = amountNumber >= 0;
  const displayAmount = typeof item.amount === 'string' ? item.amount : `${isPositive ? '+' : '-'}${Math.abs(amountNumber).toLocaleString('es-CL')}`;

  return (
    <View style={styles.transactionItem}>
      <View style={[styles.transactionIconContainer, { backgroundColor: amountNumber < 0 ? '#fee2e2' : '#dcfce7' }]}>
        <Icon name={amountNumber < 0 ? 'cart-outline' : 'cash-plus'} size={24} color={amountNumber < 0 ? '#ef4444' : '#22c55e'} />
      </View>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionType}>{description}</Text>
        {createdAt ? <Text style={styles.transactionFrom}>{createdAt.toLocaleString('es-CL')}</Text> : null}
      </View>
      <Text style={[styles.transactionAmount, { color: isPositive ? '#22c55e' : COLORS.textPrimary }]}>
        {displayAmount}
      </Text>
    </View>
  );
};

const LocationItem = ({ item }: { item: Store }) => (
  <View style={styles.locationItem}>
    <View style={styles.locationIconContainer}>
      <Icon name={item.icon} size={24} color={COLORS.primary} />
    </View>
    <View style={styles.locationInfo}>
      <Text style={styles.locationName}>{item.name}</Text>
      <Text style={styles.locationAddress}>{item.address}</Text>
    </View>
  </View>
);


// --- Pantalla Principal ---
const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<HomeScreenRouteProp>();
  const { cardId } = route.params;

  const [cardData, setCardData] = useState<GiftCard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>('Santiago');
  const [isCityPickerVisible, setCityPickerVisible] = useState(false);
  const [isHistoryVisible, setHistoryVisible] = useState(false);
  const [locations, setLocations] = useState<Store[]>([]);
  const [transactions, setTransactions] = useState<Section[]>([]);
  const [isHistoryLoading, setHistoryLoading] = useState(false);

  // Dentro de tu componente HomeScreen...
  const handleShowHistory = async () => {
        setHistoryVisible(true);
        if (transactions.length > 0 && transactions[0].data.length > 0) return; // No recargar si ya lo tenemos

        setHistoryLoading(true);
        try {
            const credentials = await Keychain.getGenericPassword();
            if (!credentials) throw new Error("Sesión no válida.");
            
            const token = credentials.password;
            const response = await fetch(`${API_URL_DEV}/api/cards/${cardId}/transactions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error("No se pudo cargar el historial.");
            
            // Mapeamos los datos de la BD a nuestra interfaz de Transaction
            const dataFromDb: GiftCardTransaction[] = await response.json();
            const formattedData = dataFromDb.map(tx => ({
                id: String(tx.id),
                type: tx.transaction_type,
                from: tx.description || 'Movimiento',
                amount: `${tx.amount > 0 ? '+' : ''}${tx.amount.toLocaleString('es-CL')}`,
                icon: tx.amount < 0 ? 'cart' : 'arrow-up', // Lógica de ícono simple
                iconColor: tx.amount < 0 ? '#ef4444' : '#22c55e',
            }));
            
            setTransactions([{ title: 'Movimientos Recientes', data: formattedData }]);

        } catch (error: any) {
            Alert.alert("Error", error.message);
            setHistoryVisible(false);
        } finally {
            setHistoryLoading(false);
        }
    };

  useEffect(() => {
    const fetchCardDetails = async () => {
      setIsLoading(true);

      // --- OPTIMIZACIÓN: AbortController para Timeout ---
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // Timeout de 10 segundos

      try {
        if (!cardId) {
          throw new Error("No se ha especificado una tarjeta.");
        }

        const credentials = await Keychain.getGenericPassword();
        if (!credentials) {
          throw new Error("No se encontraron credenciales. Por favor, inicia sesión de nuevo.");
        }
        const token = credentials.password;

        const response = await fetch(`${API_URL_DEV}/api/cards/${cardId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
          signal: controller.signal, // <-- Asociamos el controlador a la petición
        });

        // Si recibimos respuesta, cancelamos el timeout
        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "No se pudo cargar la información de la tarjeta.");
        }

        const data: GiftCard = await response.json();
        setCardData(data);

        // Mapear GiftCardTransaction[] a Transaction[] para TypeScript
        const rawTransactions: GiftCardTransaction[] = data.transactions || [];
        const mappedTransactions = rawTransactions.map(tx => ({
          id: String(tx.id),
          type: tx.transaction_type,
          from: tx.description || 'Movimiento',
          amount: `${tx.amount > 0 ? '+' : ''}${tx.amount.toLocaleString('es-CL')}`,
          icon: tx.amount < 0 ? 'cart' : 'arrow-up',
          iconColor: tx.amount < 0 ? '#ef4444' : '#22c55e'
        }));

        setTransactions([{ title: 'Movimientos Recientes', data: mappedTransactions }]);

      } catch (error: any) {
        clearTimeout(timeoutId); // También limpiamos en caso de error

        if (error.name === 'AbortError') {
          Alert.alert("Error de Conexión", "El servidor no respondió a tiempo. Revisa tu conexión a internet.");
        } else {
          Alert.alert("Error", error.message);
        }

        navigation.goBack(); // Volvemos a la pantalla anterior si hay un error
      } finally {
        setIsLoading(false);
      }
    };

    fetchCardDetails();
  }, [cardId]);

  useEffect(() => {
    const storesInCity = STORES_BY_CITY[selectedCity] || [];
    setLocations(storesInCity);
  }, [selectedCity]);

  if (isLoading || !cardData) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="arrow-left" size={28} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* --- TARJETA DE SALDO CON DATOS CORREGIDOS --- */}
        <View style={styles.balanceCard}>
          <View style={styles.cardTopRow}>
            <View>
              <Text style={styles.cardTitle}>{cardData.mensaje || cardData.empresa || `Tarjeta #${cardData.id}`}</Text>
              <Text style={styles.cardGiver}>Código: {cardData.codigo}</Text>
            </View>
            <View style={styles.giftCardBadge}>
              <Icon name="gift" size={16} color={COLORS.primary} />
              <Text style={styles.giftCardBadgeText}>GiftCard</Text>
            </View>
          </View>
          <Text style={styles.balanceAmount}>
            {`$ ${cardData.saldo_actual.toLocaleString('es-CL')}`}
          </Text>
          <View style={styles.cardFooter}>
            <View style={styles.dateContainer}>
              <Icon name="calendar-start" size={16} color={COLORS.white} style={{ opacity: 0.8 }} />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.dateLabel}>Activada el</Text>
                <Text style={styles.dateValue}>{new Date(cardData.fecha_creacion).toLocaleDateString('es-CL')}</Text>
              </View>
            </View>
            <View style={styles.dateContainer}>
              <Icon name="calendar-end" size={16} color={COLORS.white} style={{ opacity: 0.8 }} />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.dateLabel}>Vence el</Text>
                <Text style={styles.dateValue}>{new Date(cardData.fecha_expiracion).toLocaleDateString('es-CL')}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Pin', { onSuccessRoute: 'QrScanner', params: { cardId: cardData.id } })}>
            <View style={[styles.actionIconContainer, { backgroundColor: '#3b82f6' }]}>
              <Icon name="qrcode-scan" size={24} color="#fff" />
            </View>
            <Text style={styles.actionText}>Pagar con QR</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RechargeAmount', { cardId: String(cardData.id) })}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#22c55e' }]}>
              <Icon name="arrow-up-circle-outline" size={24} color="#fff" />
            </View>
            <Text style={styles.actionText}>Recargar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.locationsContainer}>
          <Text style={styles.sectionTitle}>En Dónde Usar</Text>
          <TouchableOpacity
            style={styles.citySelector}
            onPress={() => setCityPickerVisible(true)}
          >
            <Icon name="map-marker-outline" size={20} color={COLORS.textSecondary} />
            <Text style={styles.citySelectorText}>{selectedCity}</Text>
            <Icon name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <FlatList
            data={locations}
            renderItem={({ item }) => <LocationItem item={item} />}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyContent}>
                <Text style={styles.emptyContentText}>No hay locales afiliados en esta ciudad.</Text>
              </View>
            }
          />
        </View>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={handleShowHistory}
        >
          <Icon name="history" size={22} color={COLORS.primary} />
          <Text style={styles.historyButtonText}>Ver Historial de Movimientos</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* Modal para Ciudad */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isCityPickerVisible}
        onRequestClose={() => setCityPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecciona una Ciudad</Text>
              <TouchableOpacity onPress={() => setCityPickerVisible(false)}>
                <Icon name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={CITIES}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.cityItem} onPress={() => { setSelectedCity(item); setCityPickerVisible(false); }}>
                  <Text style={styles.cityItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Modal para Historial */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isHistoryVisible}
        onRequestClose={() => setHistoryVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Historial de Movimientos</Text>
              <TouchableOpacity onPress={() => setHistoryVisible(false)}>
                <Icon name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            {isHistoryLoading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }}/>
            ) : (
                <SectionList
                    sections={transactions}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => <TransactionItem item={item} />}
                    renderSectionHeader={({ section: { title } }) => (<Text style={styles.sectionHeader}>{title}</Text>)}
                    ListEmptyComponent={
                        <View style={styles.emptyContent}>
                            <Text style={styles.emptyContentText}>No hay movimientos en esta tarjeta.</Text>
                        </View>
                    }
                />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const COLORS = {
  primary: '#3b82f6',
  background: '#f4f7fc',
  card: '#ffffff',
  textPrimary: '#1f2937',
  textSecondary: '#6b7280',
  white: '#ffffff',
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', paddingVertical: 10 },
  backButton: { padding: 10, marginLeft: -10 },
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 25,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  cardTitle: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
  cardGiver: { color: COLORS.white, fontSize: 14, opacity: 0.8, marginTop: 2 },
  giftCardBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 15, paddingVertical: 6, paddingHorizontal: 12 },
  giftCardBadgeText: { color: COLORS.primary, fontWeight: 'bold', marginLeft: 6, fontSize: 12 },
  balanceAmount: { color: COLORS.white, fontSize: 40, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.2)', paddingTop: 16 },
  dateContainer: { flexDirection: 'row', alignItems: 'center' },
  dateLabel: { color: COLORS.white, fontSize: 12, opacity: 0.8 },
  dateValue: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  actionsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 40, marginBottom: 30 },
  actionButton: { alignItems: 'center' },
  actionIconContainer: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 5 },
  actionText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 14 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 16 },
  locationsContainer: { marginTop: 10, marginBottom: 10 },
  citySelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 20 },
  citySelectorText: { flex: 1, marginLeft: 10, fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  locationItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 16, borderRadius: 15, marginBottom: 12 },
  locationIconContainer: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', backgroundColor: `${COLORS.primary}1A`, marginRight: 16 },
  locationInfo: { flex: 1 },
  locationName: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  locationAddress: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  emptyContent: { padding: 20, alignItems: 'center' },
  emptyContentText: { fontSize: 14, color: COLORS.textSecondary },
  emptyLocations: { padding: 20, alignItems: 'center' },
  emptyLocationsText: { fontSize: 14, color: COLORS.textSecondary },
  historyButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: `${COLORS.primary}15`, padding: 15, borderRadius: 15, marginTop: 20 },
  historyButtonText: { color: COLORS.primary, fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', color: COLORS.textPrimary, paddingVertical: 10, backgroundColor: COLORS.background },
  transactionItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  transactionIconContainer: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  transactionDetails: { flex: 1 },
  transactionType: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  transactionFrom: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  transactionAmount: { fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  modalContainer: { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  cityItem: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  cityItemText: { fontSize: 18 }
});

export default HomeScreen;
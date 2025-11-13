import 'react-native-gesture-handler'; // ¡Debe ser la primera línea!
import React from 'react';

// --- HERRAMIENTAS DE NAVEGACIÓN ---
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// --- PROVEEDORES DE FUNCIONALIDADES GLOBALES ---
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { CartProvider } from './context/CartContext'; // Proveedor para el carrito de compras

// --- TODAS LAS PANTALLAS DE LA APP ---
import LoginScreen from './screens/LoginScreen';
import CardSelectionScreen from './screens/CardSelectionScreen';
import HomeScreen from './screens/HomeScreen';
import PinScreen from './screens/PinScreen';
import QrScannerScreen from './screens/QRScannerScreen';
import RechargeAmountScreen from './screens/RechargeAmountScreen';
import CardMergeScreen from './screens/CardMergeScreen';
import PaymentScreen from './screens/PaymentScreen';
import ShopScreen from './screens/ShopScreen';
import CardConfigScreen from './screens/CardConfigScreen';
import CartScreen from './screens/CartScreen';

import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';

// --- TIPOS PARA EL NAVEGADOR ---
import type { RootStackParamList } from './navigation/types';

// Creamos nuestro navegador Stack, especificando las rutas que manejará
const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * El componente App es el punto de entrada de toda la aplicación.
 * Su principal responsabilidad es configurar el entorno global (Proveedores)
 * y definir la estructura de navegación.
 */
function App() {
  return (
    // 1. CartProvider: Envuelve todo para que cualquier pantalla pueda acceder al carrito.
    <CartProvider>
      {/* 2. GestureHandlerRootView: Necesario para que las librerías de gestos funcionen. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* 3. BottomSheetModalProvider: Necesario para la tarjeta deslizable que usamos. */}
        <BottomSheetModalProvider>
          {/* 4. NavigationContainer: El contenedor principal de React Navigation. */}
          <NavigationContainer>
            {/* 5. Stack.Navigator: Gestiona nuestras pantallas como una pila de cartas. */}
            <Stack.Navigator 
              // La primera pantalla que se mostrará al abrir la app.
              initialRouteName="Login" 
              // Ocultamos la barra de título por defecto en todas las pantallas.
              screenOptions={{ headerShown: false }}
            >
              {/* 6. Aquí registramos cada pantalla con un nombre y su componente. */}
              {/* Flujo Principal */}
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="CardSelection" component={CardSelectionScreen} />
              <Stack.Screen name="Home" component={HomeScreen} />
              
              {/* Flujo de Pago/Recarga */}
              <Stack.Screen name="RechargeAmount" component={RechargeAmountScreen} />
              <Stack.Screen name="Payment" component={PaymentScreen} />

              {/* Flujo de Compra de GiftCards */}
              <Stack.Screen name="Shop" component={ShopScreen} />
              <Stack.Screen name="CardConfig" component={CardConfigScreen} />
              <Stack.Screen name="Cart" component={CartScreen} />
              
              {/* Flujo de Fusión de Tarjetas */}
              <Stack.Screen name="CardMerge" component={CardMergeScreen} />

              {/* Flujos de Seguridad/Utilidades */}
              <Stack.Screen name="Pin" component={PinScreen} />
              <Stack.Screen name="QrScanner" component={QrScannerScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
              
            </Stack.Navigator>
          </NavigationContainer>
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </CartProvider>
  );
}

export default App;
// navigation/types.ts

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { CardDesign } from '../types/data';

// 1. Define todas las pantallas y los parámetros que esperan.
export type RootStackParamList = {
  Login: undefined;
  CardSelection: undefined;
  Home: { cardId: string };
  Pin: { onSuccessRoute: keyof RootStackParamList; params?: any }; 
  QrScanner: { cardId?: string };
  RechargeAmount: { cardId: string };
  CardMerge: undefined;
  
  // --- LÍNEA CORREGIDA ---
  Payment: {
    amount: number;
    cardId?: string; // Opcional: solo presente cuando se recarga
    fromCart?: boolean; // Opcional: bandera para saber que venimos del carrito
  };

  Shop: undefined;
  CardConfig: { design: CardDesign }; 
  Cart: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email: string };
};

// 2. Define los tipos de la prop de navegación
export type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;
export type CardSelectionScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CardSelection'>;
export type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;
export type RechargeAmountScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RechargeAmount'>;
export type PaymentScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Payment'>;
export type CardMergeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CardMerge'>;
export type ShopScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Shop'>;
export type CardConfigScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CardConfig'>;
export type CartScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Cart'>;
export type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForgotPassword'>;
export type ResetPasswordScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ResetPassword'>;
export type ResetPasswordScreenRouteProp = RouteProp<RootStackParamList, 'ResetPassword'>;

// 3. Define los tipos de la prop de "route"
export type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;
export type RechargeAmountRouteProp = RouteProp<RootStackParamList, 'RechargeAmount'>;
export type PaymentScreenRouteProp = RouteProp<RootStackParamList, 'Payment'>;
export type CardConfigRouteProp = RouteProp<RootStackParamList, 'CardConfig'>;
export type QrScannerScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'QrScanner'>;
export type QrScannerScreenRouteProp = RouteProp<RootStackParamList, 'QrScanner'>;
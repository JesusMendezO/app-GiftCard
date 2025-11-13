// Describe una transacción individual. Deberíamos crear una tabla para esto en el futuro.
export interface Transaction {
  id: string;
  type: string;
  from: string;
  amount: string;
  icon: string;
  iconColor: string;
}
// Describe una transacción individual, alineada con la tabla `gift_card_transactions`
export interface GiftCardTransaction {
  id: number;
  transaction_id: string;
  giftcard_id: number;
  user_id: number | null;
  amount: number;
  balance_before: number;
  balance_after: number;
  transaction_type: 'redeem' | 'purchase' | 'refund' | 'adjustment';
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description: string | null;
  created_at: string;
  // Añadimos estas de la versión antigua por si las necesitas en el futuro
  icon?: string;
  iconColor?: string;
}

// Describe una Gift Card, alineada con la tabla `gift_cards`
export interface GiftCard {
    id: number;
    codigo: string;
    valor_inicial: number;
    saldo_actual: number;
    activa: boolean;
    fecha_creacion: string;
    fecha_expiracion: string;
    email_destinatario: string | null;
    empresa: string | null;
    mensaje: string | null;
    order_id: number | null;
    owner_user_id?: number | null; // Lo mantenemos opcional por si lo añades
    transactions?: GiftCardTransaction[]; 
}

// Describe el diseño de una tarjeta disponible en la tienda.
export interface CardDesign {
  id: string;
  name: string;
  gradient: string[];
  icon: string;
}

// Describe un ítem dentro del carrito de compras.
export interface CartItem {
  id: string;
  design: CardDesign;
  amount: number;
  recipientName: string;
  senderName: string;
  message: string;
  isForSomeoneElse?: boolean;
  recipientEmail?: string;
  recipientPhone?: string;
}

// Describe una tienda o local afiliado.
export interface Store {
  id: string;
  name: string;
  address: string;
  category: string;
  icon: string;
}

// Describe una sección para las listas (usado en HomeScreen).
export interface Section {
  title: string;
  data: Transaction[];
}
import type { GiftCard, Transaction } from '../types/data';
import type { CardDesign } from '../types/data';


// --- DATOS INICIALES ---
// Cambiamos de 'const' a 'let' para poder modificar el array en memoria durante la ejecución del prototipo.
let USER_CARDS: GiftCard[] = [
  {
    id: 'gc_001',
    title: 'Regalo de Cumpleaños',
    giver: 'Empresa Acme Inc.',
    balance: 25450,
    startDate: '2025-08-01',
    endDate: '2026-08-01',
    transactions: [
      { id: 't1_001', type: 'Pago en Tienda', from: 'Paris', amount: '- $19.990', icon: 'storefront-outline', iconColor: '#3b82f6' },
      { id: 't1_002', type: 'Devolución', from: 'Paris', amount: '+ $19.990', icon: 'cash-refund', iconColor: '#f59e0b' },
    ],
  },
  {
    id: 'gc_002',
    title: 'Bono de Navidad',
    giver: 'John Doe',
    balance: 75000,
    startDate: '2024-12-20',
    endDate: '2025-12-20',
    transactions: [
      { id: 't2_001', type: 'Pago en Tienda', from: 'Cineplanet', amount: '- $12.500', icon: 'storefront-outline', iconColor: '#3b82f6' },
      { id: 't2_002', type: 'Recarga de Saldo', from: 'Bonificación Empresa', amount: '+ $75.000', icon: 'cash-plus', iconColor: '#22c55e' },
    ],
  },
  {
    id: 'gc_003',
    title: 'GiftCard Café',
    giver: 'Caffè Ritazza',
    balance: 8900,
    startDate: '2025-06-15',
    endDate: '2025-09-15',
    transactions: [
       { id: 't3_001', type: 'Pago en Tienda', from: 'Caffè Ritazza', amount: '- $4.500', icon: 'storefront-outline', iconColor: '#3b82f6' },
    ],
  },
];


// --- FUNCIONES DE ACCESO Y MODIFICACIÓN ---

/**
 * Obtiene la lista ACTUAL de tarjetas de usuario.
 * Es importante usar esta función para que las pantallas siempre vean los datos más recientes
 * después de una fusión o recarga.
 */
export const getUserCards = (): GiftCard[] => {
    return USER_CARDS;
}

/**
 * Busca una tarjeta específica por su ID.
 */
export const getCardById = (id: string): GiftCard | undefined => {
    return USER_CARDS.find(card => card.id === id);
};
export const SHOP_DESIGNS: CardDesign[] = [
    { id: 'design_01', name: 'Feliz Cumpleaños', gradient: ['#6D28D9', '#4F46E5'], icon: 'cake-variant' },
    { id: 'design_02', name: 'Agradecimiento', gradient: ['#F59E0B', '#F97316'], icon: 'cards-heart' },
    { id: 'design_03', name: 'Feliz Navidad', gradient: ['#16A34A', '#DC2626'], icon: 'pine-tree' },
    { id: 'design_04', name: 'Ocasión Especial', gradient: ['#0891B2', '#0284C7'], icon: 'star-four-points' },
];
/**
 * Simula la combinación de varias tarjetas en una nueva.
 * Elimina las tarjetas viejas y añade la nueva al array.
 */
export const mergeCards = (cardIds: string[]): GiftCard | null => {
    const cardsToMerge = USER_CARDS.filter(card => cardIds.includes(card.id));
    if (cardsToMerge.length < 2) return null;

    const totalBalance = cardsToMerge.reduce((sum, card) => sum + card.balance, 0);

    const newCard: GiftCard = {
        id: `gc_${Math.random().toString(36).substr(2, 9)}`,
        title: 'Tarjeta Combinada',
        giver: 'Fusión de Tarjetas',
        balance: totalBalance,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0], // Vence en 2 años
        transactions: [{
            id: `t_${Math.random()}`,
            type: 'Fusión de Saldos',
            from: `${cardsToMerge.length} tarjetas combinadas`,
            amount: `+ $${totalBalance.toLocaleString('es-CL')}`,
            icon: 'set-merge',
            iconColor: '#8b5cf6'
        }],
    };
    

    // Filtra las tarjetas viejas y añade la nueva
    USER_CARDS = USER_CARDS.filter(card => !cardIds.includes(card.id));
    USER_CARDS.unshift(newCard); // Añade la nueva al principio

    return newCard;
};

/**
 * Simula la recarga de saldo en una tarjeta específica.
 * Modifica el saldo y añade una nueva transacción.
 */
export const rechargeCard = (cardId: string, amount: number): GiftCard | null => {
    const cardIndex = USER_CARDS.findIndex(card => card.id === cardId);
    if (cardIndex === -1) return null;

    // Actualiza el saldo
    USER_CARDS[cardIndex].balance += amount;
    
    // Añade la transacción al principio de la lista
    USER_CARDS[cardIndex].transactions.unshift({
        id: `t_${Math.random()}`,
        type: 'Recarga de Saldo',
        from: 'Pago con tarjeta',
        amount: `+ $${amount.toLocaleString('es-CL')}`,
        icon: 'cash-plus',
        iconColor: '#22c55e'
    });

    return USER_CARDS[cardIndex];
};
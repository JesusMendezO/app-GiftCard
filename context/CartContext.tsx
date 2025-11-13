import React, { createContext, useState, useContext, ReactNode } from 'react';
import type { CartItem } from '../types/data';

interface CartContextType {
    cartItems: CartItem[];
    // CAMBIO CLAVE: Ahora acepta un item sin ID.
    addToCart: (item: Omit<CartItem, 'id'>) => void;
    removeFromCart: (itemId: string) => void;
    clearCart: () => void;
    totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);

    const addToCart = (item: Omit<CartItem, 'id'>) => {
        // El ID se genera aquí, no en la pantalla de configuración.
        setCartItems(prev => [...prev, { ...item, id: `${item.design.id}-${Date.now()}` }]);
    };

    const removeFromCart = (itemId: string) => {
        setCartItems(prev => prev.filter(item => item.id !== itemId));
    };

    const clearCart = () => { setCartItems([]); };
    const totalAmount = cartItems.reduce((sum, item) => sum + item.amount, 0);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, totalAmount }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
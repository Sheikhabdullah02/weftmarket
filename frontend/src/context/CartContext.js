import React, { createContext, useState, useContext, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [cartCount, setCartCount] = useState(0);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            loadCart();
        } else {
            setCart({ items: [], total: 0 });
            setCartCount(0);
        }
    }, [user]);

    const loadCart = async () => {
        try {
            const response = await cartAPI.getCart();
            setCart(response.data);
            setCartCount(response.data.items.length);
        } catch (error) {
            console.error('Error loading cart:', error);
        }
    };

    const addToCart = async (productId, quantity, size, color) => {
        await cartAPI.addToCart({ 
            product_id: productId, 
            quantity, 
            size, 
            color 
        });
        loadCart();
    };

    const removeFromCart = async (itemId) => {
        await cartAPI.removeItem(itemId);
        loadCart();
    };

    const updateQuantity = async (itemId, quantity) => {
        await cartAPI.updateItem(itemId, { quantity });
        loadCart();
    };

    return (
        <CartContext.Provider value={{ 
            cart, 
            cartCount, 
            addToCart, 
            removeFromCart, 
            updateQuantity, 
            loadCart 
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
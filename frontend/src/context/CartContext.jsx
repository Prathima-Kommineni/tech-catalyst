import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });
    const [offer, setOffer] = useState(() => {
        const savedOffer = localStorage.getItem('offer');
        return savedOffer ? JSON.parse(savedOffer) : null;
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    useEffect(() => {
        if (offer) {
            localStorage.setItem('offer', JSON.stringify(offer));
        } else {
            localStorage.removeItem('offer');
        }
    }, [offer]);

    const addToCart = (product, quantity = 1) => {
        setCartItems(prev => {
            const existing = prev.find(item => item.productId === product.id);
            if (existing) {
                return prev.map(item => 
                    item.productId === product.id 
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
                );
            }
            return [...prev, {
                productId: product.id,
                productName: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                quantity: quantity
            }];
        });
    };

    const removeFromCart = (productId) => {
        setCartItems(prev => prev.filter(item => item.productId !== productId));
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity < 1) return;
        setCartItems(prev => prev.map(item => 
            item.productId === productId ? { ...item, quantity } : item
        ));
    };

    const clearCart = () => {
        setCartItems([]);
        setOffer(null);
    };

    const applyOffer = (offerData) => {
        setOffer(offerData);
    };

    const removeOffer = () => {
        setOffer(null);
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getDiscountAmount = () => {
        if (!offer) return 0;
        const total = getCartTotal();
        if (total < (offer.minOrderAmount || 0)) return 0;

        if (offer.discountType === 'FLAT') {
            return offer.discountValue;
        } else {
            const discount = (total * offer.discountValue) / 100;
            return Math.min(discount, offer.maxDiscount || discount);
        }
    };

    const getFinalAmount = () => {
        return getCartTotal() - getDiscountAmount();
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            offer,
            applyOffer,
            removeOffer,
            getCartTotal,
            getDiscountAmount,
            getFinalAmount
        }}>
            {children}
        </CartContext.Provider>
    );
};

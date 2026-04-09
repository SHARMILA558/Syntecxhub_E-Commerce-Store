import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { cartAPI } from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, items: action.payload, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [], loading: false });
  const { isAuthenticated } = useAuth();

  // ─── Fetch cart from server ──────────────────────────────────────────────
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      dispatch({ type: 'CLEAR_CART' });
      return;
    }
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await cartAPI.get();
      dispatch({ type: 'SET_CART', payload: res.data.data });
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // ─── Add to cart ──────────────────────────────────────────────────────────
  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return false;
    }
    try {
      const res = await cartAPI.add(productId, quantity);
      dispatch({ type: 'SET_CART', payload: res.data.data });
      toast.success('Added to cart!');
      return true;
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add to cart');
      return false;
    }
  };

  // ─── Update quantity ──────────────────────────────────────────────────────
  const updateQuantity = async (productId, quantity) => {
    try {
      const res = await cartAPI.update(productId, quantity);
      dispatch({ type: 'SET_CART', payload: res.data.data });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update cart');
    }
  };

  // ─── Remove from cart ─────────────────────────────────────────────────────
  const removeFromCart = async (productId) => {
    try {
      const res = await cartAPI.remove(productId);
      dispatch({ type: 'SET_CART', payload: res.data.data });
      toast.success('Item removed from cart');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  // ─── Clear cart ───────────────────────────────────────────────────────────
  const clearCart = async () => {
    try {
      await cartAPI.clear();
      dispatch({ type: 'CLEAR_CART' });
    } catch (err) {
      console.error('Failed to clear cart:', err);
    }
  };

  // ─── Computed values ──────────────────────────────────────────────────────
  const cartCount = state.items.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = state.items.reduce((acc, item) => {
    const price = item.product?.discountPrice || item.product?.price || 0;
    return acc + price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        ...state,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

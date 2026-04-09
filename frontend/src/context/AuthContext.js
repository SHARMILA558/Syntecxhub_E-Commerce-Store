import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../utils/api';
import { storage } from '../utils/helpers';

const AuthContext = createContext(null);

// ─── Reducer ──────────────────────────────────────────────────────────────────
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      storage.set('user', action.payload);
      storage.set('token', action.payload.token);
      localStorage.setItem('token', action.payload.token);
      return { ...state, user: action.payload, isAuthenticated: true, loading: false };

    case 'LOGOUT':
      storage.remove('user');
      storage.remove('token');
      localStorage.removeItem('token');
      return { ...state, user: null, isAuthenticated: false, loading: false };

    case 'UPDATE_USER':
      const updated = { ...state.user, ...action.payload };
      storage.set('user', updated);
      return { ...state, user: updated };

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    default:
      return state;
  }
};

// ─── Initial State ────────────────────────────────────────────────────────────
const getInitialState = () => {
  const user = storage.get('user');
  const token = localStorage.getItem('token');
  return {
    user: user || null,
    isAuthenticated: !!(user && token),
    loading: false,
  };
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, getInitialState());

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !state.user) {
      authAPI
        .getProfile()
        .then((res) => dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.data }))
        .catch(() => dispatch({ type: 'LOGOUT' }));
    }
  }, []);

  const login = async (credentials) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await authAPI.login(credentials);
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.data });
    return res.data;
  };

  const register = async (userData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await authAPI.register(userData);
    dispatch({ type: 'REGISTER_SUCCESS', payload: res.data.data });
    return res.data;
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  const updateUser = (userData) => dispatch({ type: 'UPDATE_USER', payload: userData });

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

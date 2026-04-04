import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../services/apiService';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  preferredLanguage: string;
  twoFactorEnabled: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  login: (email: string, password: string, totpToken?: string) => Promise<{ requiresTwoFactor?: boolean }>;
  register: (email: string, password: string, name: string, language?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  useEffect(() => {
    apiService.setLogoutCallback(() => {
      setUser(null);
      setAccessToken(null);
    });
  }, []);

  async function loadStoredAuth() {
    try {
      const storedToken = await AsyncStorage.getItem('apollo_access_token');
      const storedUser = await AsyncStorage.getItem('apollo_user');
      if (storedToken && storedUser) {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
        apiService.setToken(storedToken);
      }
    } catch (_e) {
      // Ignore storage errors
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string, totpToken?: string) {
    const response = await apiService.post('/auth/login', { email, password, totpToken });

    if (response.requiresTwoFactor) {
      return { requiresTwoFactor: true };
    }

    const { accessToken: token, refreshToken, user: userData } = response;
    setAccessToken(token);
    setUser(userData);
    apiService.setToken(token);

    await AsyncStorage.setItem('apollo_access_token', token);
    await AsyncStorage.setItem('apollo_refresh_token', refreshToken);
    await AsyncStorage.setItem('apollo_user', JSON.stringify(userData));

    return {};
  }

  async function register(email: string, password: string, name: string, language = 'tr') {
    await apiService.post('/auth/register', { email, password, name, language });
  }

  async function logout() {
    try {
      const refreshToken = await AsyncStorage.getItem('apollo_refresh_token');
      await apiService.post('/auth/logout', { refreshToken });
    } catch (_e) {
      // Ignore logout errors
    }
    setUser(null);
    setAccessToken(null);
    apiService.setToken(null);
    await AsyncStorage.multiRemove(['apollo_access_token', 'apollo_refresh_token', 'apollo_user']);
  }

  function updateUser(updates: Partial<User>) {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem('apollo_user', JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      accessToken,
      login,
      register,
      logout,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

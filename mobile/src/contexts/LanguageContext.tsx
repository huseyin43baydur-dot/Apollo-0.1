import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n';

interface LanguageContextType {
  language: string;
  changeLanguage: (lang: string) => Promise<void>;
  isRTL: boolean;
}

const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur'];

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('tr');

  useEffect(() => {
    AsyncStorage.getItem('apollo_language').then((stored) => {
      if (stored) {
        setLanguage(stored);
        i18n.changeLanguage(stored);
      }
    });
  }, []);

  async function changeLanguage(lang: string) {
    setLanguage(lang);
    await i18n.changeLanguage(lang);
    await AsyncStorage.setItem('apollo_language', lang);
  }

  return (
    <LanguageContext.Provider value={{
      language,
      changeLanguage,
      isRTL: RTL_LANGUAGES.includes(language),
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}

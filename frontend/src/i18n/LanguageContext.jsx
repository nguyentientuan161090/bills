import { createContext, useState, useContext } from 'react';
import { translations } from './translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    // Try to get from localStorage, default to 'en'
    try {
      return localStorage.getItem('language') || 'en';
    } catch {
      return 'en';
    }
  });

  const switchLanguage = (lang) => {
    setLanguage(lang);
    try {
      localStorage.setItem('language', lang);
    } catch {
      // Ignore localStorage errors
    }
  };

  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

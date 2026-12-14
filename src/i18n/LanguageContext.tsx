import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'de' | 'en';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
}

const STORAGE_KEY = 'fairyrule_lang_v1';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'de',
  setLang: () => {},
  toggleLang: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'de') return saved;
    } catch {
      // ignore storage errors
    }
    return 'de';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'FairyRule — Virtual Dominance, Structure & FairyRealm App'
        : 'FairyRule — Struktur, virtuelle Begleitung & FairyRealm App';
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'de' ? 'en' : 'de'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

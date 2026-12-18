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
    const title =
      lang === 'en'
        ? 'FairyRule – Online Dominatrix, Submission & Coaching'
        : 'FairyRule – Online Domina, Submission & Coaching (Schweiz)';
    const description =
      lang === 'en'
        ? 'Seeking a discreet Online Dominatrix? Virtual dominance, submission & coaching for submissive men — single or in a sexless marriage. Structure & audios.'
        : 'Online Domina gesucht? Diskrete virtuelle Dominanz, Submission & Coaching für devote Männer (Single oder in sexloser Ehe). Struktur, Audios & FairyRealm App.';
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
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

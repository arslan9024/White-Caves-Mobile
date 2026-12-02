import React, { createContext, useContext, useState } from 'react';
import { I18nManager } from 'react-native';

export type AppLanguage = 'en' | 'ar';

interface LanguageContextValue {
  language: AppLanguage;
  isRTL: boolean;
  setLanguage: (lang: AppLanguage) => void;
  t: (en: string, ar: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  isRTL: false,
  setLanguage: () => {},
  t: (en) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [language, setLanguageState] = useState<AppLanguage>('en');

  const setLanguage = (lang: AppLanguage): void => {
    setLanguageState(lang);
    const shouldBeRTL = lang === 'ar';
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.allowRTL(shouldBeRTL);
      I18nManager.forceRTL(shouldBeRTL);
    }
  };

  const t = (en: string, ar: string): string => (language === 'ar' ? ar : en);

  return (
    <LanguageContext.Provider
      value={{
        language,
        isRTL: language === 'ar',
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

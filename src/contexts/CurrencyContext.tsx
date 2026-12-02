import React, { createContext, useContext, useState } from 'react';

export type SupportedCurrency = 'AED' | 'USD' | 'EUR' | 'GBP';

const FX_RATES: Record<SupportedCurrency, number> = {
  AED: 1,
  USD: 0.27229,
  EUR: 0.251,
  GBP: 0.215,
};

interface CurrencyContextValue {
  currency: SupportedCurrency;
  setCurrency: (currency: SupportedCurrency) => void;
  convertFromAed: (aedAmount: number) => number;
  formatFromAed: (aedAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: 'AED',
  setCurrency: () => {},
  convertFromAed: (aed) => aed,
  formatFromAed: (aed) => `AED ${aed.toLocaleString('en-US')}`,
});

export function CurrencyProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [currency, setCurrency] = useState<SupportedCurrency>('AED');

  const convertFromAed = (aedAmount: number): number => {
    return Math.round(aedAmount * FX_RATES[currency]);
  };

  const formatFromAed = (aedAmount: number): string => {
    const converted = convertFromAed(aedAmount);
    return `${currency} ${converted.toLocaleString('en-US')}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        convertFromAed,
        formatFromAed,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  return useContext(CurrencyContext);
}

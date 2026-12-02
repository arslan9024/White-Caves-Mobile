import React, { createContext, useContext, useState } from 'react';

export interface ThemePalette {
  primary: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
}

const LIGHT_PALETTE: ThemePalette = {
  primary: '#E31E24',
  background: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  accent: '#10B981',
};

const DARK_PALETTE: ThemePalette = {
  primary: '#E31E24',
  background: '#0F172A',
  surface: '#1E293B',
  text: '#FFFFFF',
  textMuted: '#94A3B8',
  border: '#334155',
  accent: '#10B981',
};

interface ThemeContextValue {
  mode: 'light' | 'dark';
  palette: ThemePalette;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  palette: LIGHT_PALETTE,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [mode, setMode] = useState<'light' | 'dark'>('light');

  const toggleTheme = (): void => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        palette: mode === 'light' ? LIGHT_PALETTE : DARK_PALETTE,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

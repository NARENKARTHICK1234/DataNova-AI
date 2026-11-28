import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'dark' | 'light' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (t: Theme) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  glassLevel: 'subtle' | 'regular' | 'prominent';
  setGlassLevel: (level: 'subtle' | 'regular' | 'prominent') => void;
  animationsEnabled: boolean;
  setAnimationsEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem('datanova_theme') as Theme) || 'dark');
  const [accentColor, setAccentColor] = useState<string>(() => localStorage.getItem('datanova_accent') || '#7C3AED');
  const [glassLevel, setGlassLevel] = useState<'subtle' | 'regular' | 'prominent'>('regular');
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(true);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem('datanova_theme', t);
    if (t === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  };

  useEffect(() => {
    setTheme(theme);
  }, []);

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme,
      accentColor,
      setAccentColor,
      glassLevel,
      setGlassLevel,
      animationsEnabled,
      setAnimationsEnabled
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

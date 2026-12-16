import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type ThemeId = 'nomlyi' | 'nocturne' | 'coastal' | 'alpine';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  mode: 'light' | 'dark';
  bgSwatch: string;
  accentSwatch: string;
  description: string;
}

export const THEMES: readonly ThemeMeta[] = [
  {
    id: 'nomlyi',
    name: 'Nomlyi Original',
    shortName: 'Original',
    mode: 'light',
    bgSwatch: '#FCFBF8',
    accentSwatch: '#FF5A1F',
    description: 'Cream, papaya & lagoon',
  },
  {
    id: 'nocturne',
    name: 'Nocturne Cedar',
    shortName: 'Nocturne',
    mode: 'dark',
    bgSwatch: '#0E1311',
    accentSwatch: '#D88C51',
    description: 'Deep pine slate & cedar',
  },
  {
    id: 'coastal',
    name: 'Coastal Laterite',
    shortName: 'Coastal',
    mode: 'light',
    bgSwatch: '#FBF7EF',
    accentSwatch: '#0E636B',
    description: 'Sunlit sand & ocean teal',
  },
  {
    id: 'alpine',
    name: 'Alpine Mist',
    shortName: 'Alpine',
    mode: 'light',
    bgSwatch: '#F4F6F5',
    accentSwatch: '#265C4B',
    description: 'Crisp slate & Himalayan pine',
  },
] as const;

const STORAGE_KEY = 'nomlyi-theme';

function getInitialTheme(): ThemeId {
  if (typeof window === 'undefined') return 'nomlyi';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeId | null;
    if (saved && THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'nomlyi';
}

interface ThemeContextValue {
  theme: ThemeId;
  themeMeta: ThemeMeta;
  setTheme: (id: ThemeId) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(getInitialTheme);

  const themeMeta = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = themeMeta.mode;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme, themeMeta.mode]);

  const setTheme = (id: ThemeId) => {
    setThemeState(id);
  };

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setThemeState(next.id);
  };

  return (
    <ThemeContext.Provider value={{ theme, themeMeta, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

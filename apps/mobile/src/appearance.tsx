import AsyncStorage from '@react-native-async-storage/async-storage';
import { appTheme, colorThemes, parish, parishClock, textSizes, type AppTheme, type ColorTheme, type TextSize } from '@parish/core';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

/** Light or dark: as the phone is set, or always one of them. */
export const modes = ['system', 'light', 'dark'] as const;
export type Mode = (typeof modes)[number];

interface Appearance {
  colorTheme: ColorTheme;
  mode: Mode;
  textSize: TextSize;
}

interface AppearanceState extends Appearance {
  theme: AppTheme;
  choose: (change: Partial<Appearance>) => void;
}

const STORAGE_KEY = `${parish.id}.appearance`;
const initial: Appearance = { colorTheme: 'parish', mode: 'system', textSize: 'standard' };

function parse(raw: string | null): Appearance {
  try {
    const saved = raw ? (JSON.parse(raw) as Partial<Appearance>) : {};
    return {
      colorTheme: colorThemes.find((c) => c === saved.colorTheme) ?? initial.colorTheme,
      mode: modes.find((m) => m === saved.mode) ?? initial.mode,
      textSize: textSizes.find((s) => s === saved.textSize) ?? initial.textSize,
    };
  } catch {
    return initial;
  }
}

const AppearanceContext = createContext<AppearanceState | null>(null);

/** The person's colour theme, light or dark choice and text size, kept on the phone; renders nothing until it is read. */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>();
  const system = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setAppearance(parse(raw)))
      .catch(() => setAppearance(initial));
  }, []);

  const current = appearance ?? initial;
  const dark = current.mode === 'system' ? system === 'dark' : current.mode === 'dark';
  // The seasonal theme looks at today's date at the church; it changes at most once a day.
  const today = parishClock().date;
  const theme = useMemo(() => appTheme(current.colorTheme, dark, today, current.textSize), [current.colorTheme, dark, today, current.textSize]);

  if (!appearance) return null;

  const choose = (change: Partial<Appearance>) => {
    const next = { ...appearance, ...change };
    setAppearance(next);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  return <AppearanceContext value={{ ...appearance, theme, choose }}>{children}</AppearanceContext>;
}

export function useAppearance(): AppearanceState {
  const state = use(AppearanceContext);
  if (!state) throw new Error('useAppearance must be used inside AppearanceProvider');
  return state;
}

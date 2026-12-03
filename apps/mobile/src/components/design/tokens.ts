// Design tokens beyond the Material theme: the gold accent, brand gradients and shapes.
import type { AppTheme } from '@parish/core';
import { useTheme, type MD3Theme } from 'react-native-paper';

/**
 * How far text may grow with the phone's font size setting, where its space is fixed: headings,
 * pills, tab labels, tiles. Body text is left to grow freely.
 */
export const maxTextScale = { heading: 1.15, label: 1.2 } as const;

export const radius = { card: 24, tile: 20, button: 16 } as const;

/** Gold that reads on every theme's header gradient and over photos. */
export const gold = '#E2B85C';

/** The header gradient of the colour theme in use, for headers, the Pray button and feature cards. */
export function useBrandGradient() {
  return useTheme<AppTheme>().brand.header;
}

/** The main action button's colours in the theme in use: its gradient, or gold with dark text in the dark. */
export function useActionColors() {
  return useTheme<AppTheme>().brand.action;
}

/** Darkens the lower part of a photo so white text on it stays readable. */
export const photoScrim = ['rgba(8,10,18,0.35)', 'rgba(8,10,18,0)', 'rgba(8,10,18,0.88)'] as const;

/** The quiet card surface used across the app. */
export const panel = (theme: MD3Theme) => ({
  backgroundColor: theme.dark ? theme.colors.elevation.level2 : '#FFFFFF',
  borderColor: theme.colors.outlineVariant,
});

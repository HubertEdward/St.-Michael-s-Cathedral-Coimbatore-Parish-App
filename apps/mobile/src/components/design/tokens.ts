// Design tokens beyond the Material theme: the gold accent, brand gradients and shapes.
import { useTheme, type MD3Theme } from 'react-native-paper';

/**
 * How far text may grow with the phone's font size setting, where its space is fixed: headings,
 * pills, tab labels, tiles. Body text is left to grow freely.
 */
export const maxTextScale = { heading: 1.15, label: 1.2 } as const;

export const radius = { card: 24, tile: 20, button: 16 } as const;

/** Gold that reads on the crimson gradients and over photos. */
export const gold = '#E2B85C';

/** Deep crimson for headers and feature cards in the light theme. */
export const crimson = ['#3D0710', '#7A1626', '#9E2436'] as const;

/** Midnight blue in their place in the dark theme, where crimson on near-black reads heavy. */
export const midnight = ['#0A1222', '#15264A', '#233C6E'] as const;

/** The parish's header gradient for the current theme: crimson by day, midnight blue in the dark. */
export function useBrandGradient() {
  return useTheme().dark ? midnight : crimson;
}

/** The main action button: crimson with white text, or gold with dark text in the dark theme. */
export function useActionColors() {
  return useTheme().dark
    ? { gradient: ['#B8912F', '#E2B85C', '#F0D38A'] as const, text: '#2A1E00', icon: '#2A1E00' }
    : { gradient: crimson, text: '#FFFFFF', icon: gold };
}

/** Darkens the lower part of a photo so white text on it stays readable. */
export const photoScrim = ['rgba(8,10,18,0.35)', 'rgba(8,10,18,0)', 'rgba(8,10,18,0.88)'] as const;

/** The quiet card surface used across the app. */
export const panel = (theme: MD3Theme) => ({
  backgroundColor: theme.dark ? theme.colors.elevation.level2 : '#FFFFFF',
  borderColor: theme.colors.outlineVariant,
});

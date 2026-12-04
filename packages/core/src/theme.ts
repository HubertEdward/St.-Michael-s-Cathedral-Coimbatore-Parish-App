// Material 3 themes for both apps: the parish's own colours (see its profile), and colour themes a parishioner
// can choose on the phone, each with a light and a dark version, plus one that follows the Church's seasons.
import { configureFonts, MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { liturgicalSeason } from './liturgical';
import { parish } from './parish';

/**
 * How big the text is, chosen on the phone: compact fits the most on a screen, large suits weaker eyes.
 * The phone's own font size setting still applies on top.
 */
export const textSizes = ['compact', 'standard', 'large'] as const;
export type TextSize = (typeof textSizes)[number];

/** For each text size: how much Material's text grows (body text a little more), and how big headings and page pictures are. */
const sizing: Record<TextSize, { text: number; body: number; heading: number }> = {
  compact: { text: 1, body: 1, heading: 0.78 },
  standard: { text: 1, body: 1.07, heading: 0.86 },
  large: { text: 1.12, body: 1.15, heading: 1 },
};

type Variant = Exclude<keyof MD3Theme['fonts'], 'default'>;

function fontsFor(size: TextSize) {
  const { text, body } = sizing[size];
  const config: Partial<Record<Variant, { fontSize: number; lineHeight: number }>> = {};
  for (const [name, font] of Object.entries(MD3LightTheme.fonts)) {
    if (name === 'default' || !('fontSize' in font)) continue;
    const k = name.startsWith('body') ? body : text;
    config[name as Variant] = { fontSize: Math.round(font.fontSize * k), lineHeight: Math.round(font.lineHeight * k) };
  }
  return configureFonts({ config });
}

type Colors = Partial<MD3Theme['colors']>;
/** A header gradient, dark to light, for page headers, the Pray button and feature cards. */
export type Gradient = readonly [string, string, string];

/** One theme's colours, in light and dark. */
export interface Palette {
  light: Colors;
  dark: Colors;
  header: { light: Gradient; dark: Gradient };
}

/** A Material theme plus the parish app's own brand colours. */
export type AppTheme = MD3Theme & {
  /** Headings and page pictures are this much of their full size, by the chosen text size. */
  scale: number;
  brand: {
    header: Gradient;
    /** The main action button: its gradient, label colour and icon colour. */
    action: { gradient: Gradient; text: string; icon: string };
  };
};

const goldAction = { gradient: ['#B8912F', '#E2B85C', '#F0D38A'] as Gradient, text: '#2A1E00', icon: '#2A1E00' };

function build(palette: Palette, dark: boolean, size: TextSize): AppTheme {
  const base = dark ? MD3DarkTheme : MD3LightTheme;
  const header = dark ? palette.header.dark : palette.header.light;
  return {
    ...base,
    fonts: fontsFor(size),
    scale: sizing[size].heading,
    colors: { ...base.colors, ...(dark ? palette.dark : palette.light) },
    brand: { header, action: dark ? goldAction : { gradient: header, text: '#FFFFFF', icon: '#F3D58A' } },
  };
}

/** The office web app and the parishioner app's default: the parish's own colours. */
export const lightTheme = build(parish.colors, false, 'standard');
export const darkTheme = build(parish.colors, true, 'standard');

// Colour themes shared by every parish. Gold stays the accent throughout, as on the parish's headers.
const marian: Palette = {
  light: {
    primary: '#1F4E8C', onPrimary: '#FFFFFF', primaryContainer: '#D6E3FF', onPrimaryContainer: '#001B3E',
    secondary: '#5B6475', onSecondary: '#FFFFFF', secondaryContainer: '#DFE2EC', onSecondaryContainer: '#181C26',
    tertiary: '#8A6A12', onTertiary: '#FFFFFF', tertiaryContainer: '#FCE3A0', onTertiaryContainer: '#2A1F00',
    background: '#F7F9FD', onBackground: '#191C21', surface: '#F7F9FD', onSurface: '#191C21',
    surfaceVariant: '#E1E5EE', onSurfaceVariant: '#43474F', outline: '#737780', outlineVariant: '#C8CDD8',
    elevation: { level0: 'transparent', level1: '#EFF3FA', level2: '#EAEFF8', level3: '#E5EBF6', level4: '#E3E9F5', level5: '#DFE6F3' },
  },
  dark: {
    primary: '#A9C7FF', onPrimary: '#003063', primaryContainer: '#1F3F70', onPrimaryContainer: '#D6E3FF',
    secondary: '#C3C7D3', onSecondary: '#2C313C', secondaryContainer: '#333A48', onSecondaryContainer: '#DFE2EC',
    tertiary: '#E9C46A', onTertiary: '#3B2A00', tertiaryContainer: '#4A3A12', onTertiaryContainer: '#FFE3A1',
    background: '#10131A', onBackground: '#E2E5EC', surface: '#10131A', onSurface: '#E2E5EC',
    surfaceVariant: '#2C313B', onSurfaceVariant: '#C3C7D1', outline: '#8C919B', outlineVariant: '#3B414C',
    inverseSurface: '#E2E5EC', inverseOnSurface: '#1C212B', inversePrimary: '#1F4E8C',
    elevation: { level0: 'transparent', level1: '#171B23', level2: '#1C212B', level3: '#212733', level4: '#232A36', level5: '#272E3B' },
  },
  header: { light: ['#0E2A52', '#1F4E8C', '#3A6FB5'], dark: ['#0A1426', '#14294D', '#1F3F70'] },
};

const green: Palette = {
  light: {
    primary: '#2E6B3F', onPrimary: '#FFFFFF', primaryContainer: '#CDEFD1', onPrimaryContainer: '#00210B',
    secondary: '#7A5B0C', onSecondary: '#FFFFFF', secondaryContainer: '#FBE3A6', onSecondaryContainer: '#271900',
    tertiary: '#3B6470', onTertiary: '#FFFFFF', tertiaryContainer: '#BFE9F7', onTertiaryContainer: '#001F27',
    background: '#F7FAF4', onBackground: '#191D19', surface: '#F7FAF4', onSurface: '#191D19',
    surfaceVariant: '#E0E6DC', onSurfaceVariant: '#424940', outline: '#727970', outlineVariant: '#C3CBBF',
    elevation: { level0: 'transparent', level1: '#EFF4EC', level2: '#EAF0E6', level3: '#E5ECE1', level4: '#E3EADF', level5: '#DFE7DB' },
  },
  dark: {
    primary: '#9AD6A3', onPrimary: '#003916', primaryContainer: '#1E4D2B', onPrimaryContainer: '#CDEFD1',
    secondary: '#E9C46A', onSecondary: '#3B2A00', secondaryContainer: '#4A3A12', onSecondaryContainer: '#FFE3A1',
    tertiary: '#A3CDDB', onTertiary: '#033640', tertiaryContainer: '#234C57', onTertiaryContainer: '#BFE9F7',
    background: '#0F1510', onBackground: '#E0E4DC', surface: '#0F1510', onSurface: '#E0E4DC',
    surfaceVariant: '#2A322B', onSurfaceVariant: '#C0C9BD', outline: '#8A9387', outlineVariant: '#394339',
    inverseSurface: '#E0E4DC', inverseOnSurface: '#1A221B', inversePrimary: '#2E6B3F',
    elevation: { level0: 'transparent', level1: '#151C16', level2: '#1A221B', level3: '#1F2820', level4: '#212B22', level5: '#252F26' },
  },
  header: { light: ['#123D22', '#2E6B3F', '#4C8A5A'], dark: ['#0B1A10', '#163420', '#1E4D2B'] },
};

const violet: Palette = {
  light: {
    primary: '#5E3A8C', onPrimary: '#FFFFFF', primaryContainer: '#EBDCFF', onPrimaryContainer: '#20063F',
    secondary: '#7A5B0C', onSecondary: '#FFFFFF', secondaryContainer: '#FBE3A6', onSecondaryContainer: '#271900',
    tertiary: '#8C3A5E', onTertiary: '#FFFFFF', tertiaryContainer: '#FFD8E6', onTertiaryContainer: '#3A0020',
    background: '#FAF7FC', onBackground: '#1D1A20', surface: '#FAF7FC', onSurface: '#1D1A20',
    surfaceVariant: '#E8E0EC', onSurfaceVariant: '#4A4550', outline: '#7B7581', outlineVariant: '#CDC4D2',
    elevation: { level0: 'transparent', level1: '#F4EFF7', level2: '#F0EAF4', level3: '#EBE4F1', level4: '#E9E2EF', level5: '#E6DEED' },
  },
  dark: {
    primary: '#D4BBFF', onPrimary: '#3B1A64', primaryContainer: '#4A2C72', onPrimaryContainer: '#EBDCFF',
    secondary: '#E9C46A', onSecondary: '#3B2A00', secondaryContainer: '#4A3A12', onSecondaryContainer: '#FFE3A1',
    tertiary: '#FFB0CD', onTertiary: '#5A1136', tertiaryContainer: '#6E2648', onTertiaryContainer: '#FFD8E6',
    background: '#141118', onBackground: '#E7E0EB', surface: '#141118', onSurface: '#E7E0EB',
    surfaceVariant: '#332D3A', onSurfaceVariant: '#CBC3D0', outline: '#958E9B', outlineVariant: '#433C4A',
    inverseSurface: '#E7E0EB', inverseOnSurface: '#201B26', inversePrimary: '#5E3A8C',
    elevation: { level0: 'transparent', level1: '#1B1720', level2: '#201B26', level3: '#26202D', level4: '#282230', level5: '#2C2534' },
  },
  header: { light: ['#2C1450', '#5E3A8C', '#7D58AD'], dark: ['#150B24', '#2A1848', '#40266A'] },
};

const whiteGold: Palette = {
  light: {
    primary: '#7A5B0C', onPrimary: '#FFFFFF', primaryContainer: '#FBE3A6', onPrimaryContainer: '#271900',
    secondary: '#8C1D2C', onSecondary: '#FFFFFF', secondaryContainer: '#F8DCDD', onSecondaryContainer: '#3F0009',
    tertiary: '#2F4A7A', onTertiary: '#FFFFFF', tertiaryContainer: '#D8E2FA', onTertiaryContainer: '#0B1D3D',
    background: '#FFFDF8', onBackground: '#1E1B16', surface: '#FFFDF8', onSurface: '#1E1B16',
    surfaceVariant: '#EFE8DA', onSurfaceVariant: '#4D4639', outline: '#7F7667', outlineVariant: '#D6CDBD',
    elevation: { level0: 'transparent', level1: '#FAF6EE', level2: '#F6F1E6', level3: '#F2ECDF', level4: '#F0EADC', level5: '#EDE6D6' },
  },
  dark: {
    primary: '#E9C46A', onPrimary: '#3B2A00', primaryContainer: '#4A3A12', onPrimaryContainer: '#FFE3A1',
    secondary: '#FFB3B3', onSecondary: '#5C1520', secondaryContainer: '#5C2630', onSecondaryContainer: '#FFDAD9',
    tertiary: '#A9C7FF', onTertiary: '#0B2350', tertiaryContainer: '#24395E', onTertiaryContainer: '#D6E3FF',
    background: '#15130F', onBackground: '#E9E2D8', surface: '#15130F', onSurface: '#E9E2D8',
    surfaceVariant: '#36312A', onSurfaceVariant: '#CFC6B8', outline: '#999080', outlineVariant: '#4A443A',
    inverseSurface: '#E9E2D8', inverseOnSurface: '#211E19', inversePrimary: '#7A5B0C',
    elevation: { level0: 'transparent', level1: '#1C1A15', level2: '#211E19', level3: '#27241E', level4: '#292620', level5: '#2D2923' },
  },
  header: { light: ['#5C430A', '#9A7420', '#C49A3C'], dark: ['#1A150A', '#3A2D10', '#5A4618'] },
};

/** The colour themes a parishioner can choose, the parish's own first; `season` follows the Church's year. */
export const colorThemes = ['parish', 'season', 'marian', 'green', 'violet', 'whiteGold'] as const;
export type ColorTheme = (typeof colorThemes)[number];

const palettes: Record<Exclude<ColorTheme, 'season'>, Palette> = { parish: parish.colors, marian, green, violet, whiteGold };

/** The liturgical colour of each season: violet for Advent and Lent, white and gold for Christmas and Easter. */
const seasonPalette = { advent: 'violet', lent: 'violet', christmas: 'whiteGold', easter: 'whiteGold', ordinary: 'green' } as const;

/** The palette a theme uses on a "YYYY-MM-DD" date (only the seasonal theme changes with the date). */
export function paletteFor(theme: ColorTheme, date: string): Exclude<ColorTheme, 'season'> {
  return theme === 'season' ? seasonPalette[liturgicalSeason(date)] : theme;
}

/** The Material theme for a colour theme, light or dark, on a "YYYY-MM-DD" date, at a text size. */
export function appTheme(theme: ColorTheme, dark: boolean, date: string, size: TextSize): AppTheme {
  return build(palettes[paletteFor(theme, date)], dark, size);
}

/** The colours to show for a theme in a picker: its header gradient and accent, light or dark. */
export function themeSwatch(theme: ColorTheme, dark: boolean, date: string) {
  const palette = palettes[paletteFor(theme, date)];
  const colors = dark ? palette.dark : palette.light;
  return { header: dark ? palette.header.dark : palette.header.light, primary: colors.primary!, background: colors.background!, container: colors.primaryContainer! };
}

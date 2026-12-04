import { colorThemes, liturgicalSeason, parishClock, textSizes, themeSwatch, type ColorTheme, type TextSize } from '@parish/core';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { Icon, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { modes, useAppearance, type Mode } from '@/appearance';
import { Tap } from '@/components/design/Tap';
import { gold, radius } from '@/components/design/tokens';


// No icons on the choices: Tamil words need the whole width of each button.

/** Text size, light or dark, and a colour theme, each colour theme shown as a small preview of its header and accent. */
export function ThemePicker() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { colorTheme, mode, textSize, choose } = useAppearance();
  const today = parishClock().date;
  const season = liturgicalSeason(today);

  return (
    <View style={styles.wrap}>
      <Text variant="titleMedium">{t('settings.textSize')}</Text>
      <SegmentedButtons
        value={textSize}
        onValueChange={(value) => choose({ textSize: value as TextSize })}
        buttons={textSizes.map((s) => ({ value: s, label: t(`settings.textSizes.${s}`), labelStyle: styles.segmentLabel }))}
      />
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {t('settings.textSample')}
      </Text>
      <Text variant="titleMedium" style={styles.heading}>
        {t('settings.mode')}
      </Text>
      <SegmentedButtons
        value={mode}
        onValueChange={(value) => choose({ mode: value as Mode })}
        buttons={modes.map((m) => ({ value: m, label: t(`settings.modes.${m}`), labelStyle: styles.segmentLabel }))}
      />
      <Text variant="titleMedium" style={styles.heading}>
        {t('settings.colorTheme')}
      </Text>
      <View style={styles.grid}>
        {colorThemes.map((c) => (
          <Swatch
            key={c}
            id={c}
            dark={theme.dark}
            today={today}
            selected={c === colorTheme}
            label={t(`settings.themes.${c}`)}
            hint={c === 'season' ? t('settings.seasonNow', { season: t(`settings.seasons.${season}`) }) : undefined}
            onPress={() => choose({ colorTheme: c })}
          />
        ))}
      </View>
    </View>
  );
}

interface SwatchProps {
  id: ColorTheme;
  dark: boolean;
  today: string;
  selected: boolean;
  label: string;
  hint?: string;
  onPress: () => void;
}

function Swatch({ id, dark, today, selected, label, hint, onPress }: SwatchProps) {
  const theme = useTheme();
  const swatch = themeSwatch(id, dark, today);
  return (
    <Tap
      onPress={onPress}
      accessibilityRole="radio"
      selected={selected}
      accessibilityLabel={label}
      style={[
        styles.card,
        { backgroundColor: swatch.background, borderColor: selected ? theme.colors.primary : theme.colors.outlineVariant, borderWidth: selected ? 2 : StyleSheet.hairlineWidth },
      ]}>
      <LinearGradient colors={swatch.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <Icon source={id === 'season' ? 'calendar-star' : 'church'} size={20} color={gold} />
        {selected && (
          <View style={styles.check}>
            <Icon source="check" size={16} color="#FFFFFF" />
          </View>
        )}
      </LinearGradient>
      <View style={styles.body}>
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: swatch.primary }]} />
          <View style={[styles.dot, { backgroundColor: swatch.container }]} />
          <View style={[styles.dot, { backgroundColor: gold }]} />
        </View>
        <Text variant="titleSmall" numberOfLines={2} style={{ color: dark ? '#FFFFFF' : '#1F1B16' }}>
          {label}
        </Text>
        {hint && (
          <Text variant="bodySmall" numberOfLines={2} style={{ color: dark ? 'rgba(255,255,255,0.75)' : 'rgba(31,27,22,0.7)' }}>
            {hint}
          </Text>
        )}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  heading: { marginTop: 8 },
  segmentLabel: { flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: '45%', borderRadius: radius.tile, overflow: 'hidden' },
  header: { height: 56, padding: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  body: { padding: 12, gap: 6 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.15)' },
});

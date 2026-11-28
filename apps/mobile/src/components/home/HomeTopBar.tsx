import { parishClock, useMyMessages } from '@parish/core';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { TOP_ACTION_SIZE } from '@/components/TopActions';
import { Tap } from '@/components/design/Tap';
import { gold, maxTextScale } from '@/components/design/tokens';
import { languageNames, languages, useLanguage, useLanguageState } from '@/i18n';

/** "Good evening" by the hour at the church, and a one-tap language switch; the bell and profile sit to its right. */
export function HomeTopBar() {
  const { t } = useTranslation();
  const language = useLanguage();
  const { choose } = useLanguageState();
  // Leave room for the profile button, and for the bell beside it once the person is in the parish.
  const buttons = useMyMessages().data != null ? 2 : 1;
  const { minutes } = parishClock();
  const greeting = minutes < 12 * 60 ? t('home.morning') : minutes < 17 * 60 ? t('home.afternoon') : t('home.evening');
  const other = languages.find((l) => l !== language);
  const icon = minutes < 12 * 60 ? 'weather-sunset-up' : minutes < 17 * 60 ? 'white-balance-sunny' : 'weather-night';

  return (
    <View style={[styles.row, { marginRight: buttons * (TOP_ACTION_SIZE + 10) }]}>
      <View style={styles.greeting}>
        <Icon source={icon} size={20} color={gold} />
        <Text variant="titleMedium" numberOfLines={1} maxFontSizeMultiplier={maxTextScale.label} style={styles.greetingText}>
          {greeting}
        </Text>
      </View>
      {other && (
        <Tap onPress={() => void choose(other)} style={styles.pill} accessibilityLabel={languageNames[other]}>
          <Text variant="labelLarge" maxFontSizeMultiplier={maxTextScale.label} style={styles.white}>
            {languageNames[other]}
          </Text>
        </Tap>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 42 },
  // The greeting gives way (and ends in "…") so the language button always fits.
  greeting: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, minWidth: 0 },
  greetingText: { color: '#FFFFFF', flexShrink: 1 },
  white: { color: '#FFFFFF' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    flexShrink: 0,
  },
});

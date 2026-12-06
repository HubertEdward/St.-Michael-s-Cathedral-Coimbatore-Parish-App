import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { Tap } from '@/components/design/Tap';
import { maxTextScale } from '@/components/design/tokens';

export const tileColors = {
  crimson: ['#7A1626', '#C2364C'],
  blue: ['#1E3A66', '#4A72B0'],
  gold: ['#7A5A10', '#D1A440'],
  green: ['#1F5A4A', '#3E9479'],
} as const;
const { crimson, blue, gold, green } = tileColors;

export interface TileAction {
  label: string;
  icon: string;
  colors: readonly [string, string];
  href: Href;
}

/** What people open most after Mass times, prayers and songs (which have their own tabs): two rows of round tiles. */
export function QuickActions() {
  const { t } = useTranslation();
  const actions: TileAction[] = [
    { label: t('home.intention'), icon: 'candle', colors: gold, href: '/requests/intention' },
    { label: t('home.news'), icon: 'bullhorn-variant', colors: green, href: '/news' },
    { label: t('home.messages'), icon: 'bell-outline', colors: crimson, href: '/messages' },
    { label: t('home.groups'), icon: 'account-group', colors: blue, href: '/groups' },
    { label: t('home.roster'), icon: 'clipboard-text-clock', colors: blue, href: '/roster' },
    { label: t('home.sacraments'), icon: 'water', colors: crimson, href: '/sacraments' },
    { label: t('home.certificate'), icon: 'file-certificate', colors: green, href: '/requests/certificate' },
    { label: t('home.myRequests'), icon: 'inbox-full', colors: gold, href: '/requests' },
  ];
  return <TileGrid actions={actions} />;
}

/** Round tiles, four to a row, each opening a page. */
export function TileGrid({ actions }: { actions: TileAction[] }) {
  return (
    <View style={styles.grid}>
      {actions.map((action) => (
        <Tap key={action.label} onPress={() => router.push(action.href)} style={styles.action} accessibilityLabel={action.label}>
          <LinearGradient colors={action.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
            <Icon source={action.icon} size={26} color="#FFFFFF" />
          </LinearGradient>
          <Text variant="labelMedium" numberOfLines={2} maxFontSizeMultiplier={maxTextScale.label} style={styles.label}>
            {action.label}
          </Text>
        </Tap>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  action: { width: '25%', alignItems: 'center', gap: 8, paddingHorizontal: 2 },
  tile: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  label: { textAlign: 'center', fontSize: 13, lineHeight: 18 },
});

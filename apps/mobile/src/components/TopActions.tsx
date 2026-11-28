import { useAccount, useMyMessages } from '@parish/core';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Tap } from '@/components/design/Tap';
import { gold, maxTextScale } from '@/components/design/tokens';
import { useRefreshOnFocus } from '@/components/useRefreshOnFocus';

/** Room the buttons take at the top of a tab: page titles start below them, and a bar beside them stops short. */
export const TOP_ACTIONS_SPACE = 58;
/** Each round button's size; they sit 10 apart. */
export const TOP_ACTION_SIZE = 42;
export const TOP_ACTIONS_WIDTH = 2 * TOP_ACTION_SIZE + 10;

/**
 * The messages bell and the profile button, fixed at the top right of every tab so they never scroll away.
 * The bell shows once the person is in the parish, with the number of new messages.
 */
export function TopActions() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const mine = useMyMessages();
  useRefreshOnFocus(mine.refetch);
  const messages = mine.data;
  const unread = messages?.unread ?? 0;
  const signedIn = !!account.data;
  const button = [styles.round, { backgroundColor: theme.colors.primary, shadowColor: theme.dark ? '#000000' : '#3D0710' }];

  return (
    <View pointerEvents="box-none" style={[styles.row, { top: insets.top + 8 }]}>
      {messages != null && (
        <Tap
          onPress={() => router.push('/messages')}
          style={button}
          accessibilityLabel={unread > 0 ? `${t('messages.title')}, ${t('messages.newCount', { count: unread })}` : t('messages.title')}>
          <Icon source={unread > 0 ? 'bell-ring' : 'bell-outline'} size={22} color={theme.colors.onPrimary} />
          {unread > 0 && (
            <View style={[styles.badge, { borderColor: theme.colors.primary, backgroundColor: theme.dark ? '#FFFFFF' : gold }]}>
              <Text variant="labelSmall" maxFontSizeMultiplier={maxTextScale.label} style={styles.badgeText}>
                {unread > 9 ? '9+' : unread}
              </Text>
            </View>
          )}
        </Tap>
      )}
      <Tap onPress={() => router.push('/account')} style={button} accessibilityLabel={signedIn ? t('account.myFamily') : t('account.signIn')}>
        <Icon source={signedIn ? 'account-circle' : 'account-circle-outline'} size={24} color={theme.colors.onPrimary} />
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', right: 16, flexDirection: 'row', gap: 10, zIndex: 10 },
  round: {
    width: TOP_ACTION_SIZE,
    height: TOP_ACTION_SIZE,
    borderRadius: TOP_ACTION_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#2A1E00', fontWeight: '700', fontSize: 11, lineHeight: 14 },
});

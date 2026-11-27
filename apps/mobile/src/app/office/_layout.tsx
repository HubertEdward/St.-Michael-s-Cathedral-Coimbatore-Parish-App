import { isDemo, useOfficeAccount } from '@parish/core';
import { OfficeShell } from '@parish/office';
import { router } from 'expo-router';
import { View } from 'react-native';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/Screen';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/more'));

/**
 * The parish office, inside the parishioner app: the same pages as the office web app, for whoever is signed
 * in with a number on the office team (the parish priest or office staff).
 */
export default function OfficeLayout() {
  const { t } = useTranslation();
  const theme = useTheme();
  const account = useOfficeAccount();

  if (account.isPending) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator accessibilityLabel={t('common.loading')} />
      </View>
    );
  }
  if (!account.data) {
    return (
      <Screen>
        <Text variant="bodyLarge">{t('office.onlyTeam')}</Text>
        <Button mode="contained" icon="login" onPress={() => router.replace('/account/sign-in')}>
          {t('account.signIn')}
        </Button>
        <Button onPress={leave}>{t('office.back')}</Button>
      </Screen>
    );
  }
  return <OfficeShell me={account.data} basePath="/office" onExit={leave} badge={isDemo() ? t('office.demoBadge') : undefined} />;
}

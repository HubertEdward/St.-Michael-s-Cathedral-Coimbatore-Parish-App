import { isDemo, parish, useResetDemo, type Language } from '@parish/core';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Card, SegmentedButtons, Snackbar, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/Screen';
import { ThemePicker } from '@/components/ThemePicker';
import { languageNames, languages, useLanguage, useLanguageState, useLocalized } from '@/i18n';

export default function Settings() {
  const { t } = useTranslation();
  const text = useLocalized();
  const language = useLanguage();
  const { choose } = useLanguageState();
  const reset = useResetDemo();
  const [resetDone, setResetDone] = useState(false);

  return (
    <Screen>
      {languages.length > 1 && (
        <>
          <Text variant="titleMedium">{t('settings.language')}</Text>
          <SegmentedButtons
            value={language}
            onValueChange={(value) => choose(value as Language)}
            buttons={languages.map((code) => ({ value: code, label: languageNames[code] }))}
          />
        </>
      )}
      <ThemePicker />
      <Card mode="outlined">
        <Card.Title title={t('settings.about')} titleVariant="titleMedium" />
        <Card.Content style={{ gap: 8 }}>
          <Text variant="bodyMedium">{t('settings.aboutText', { name: text(parish.name) })}</Text>
          <Text variant="bodySmall">{t('settings.version', { version: Constants.expoConfig?.version ?? '' })}</Text>
        </Card.Content>
      </Card>
      <Button mode="outlined" icon="shield-account-outline" onPress={() => router.push('/privacy')}>
        {t('settings.privacy')}
      </Button>
      {isDemo() && (
        <Card mode="outlined">
          <Card.Title title={t('settings.demoTitle')} titleVariant="titleMedium" />
          <Card.Content>
            <Text variant="bodyMedium">{t('settings.demoBody')}</Text>
          </Card.Content>
          <Card.Actions>
            <Button icon="restore" loading={reset.isPending} labelStyle={{ flexShrink: 1 }} onPress={() => reset.mutate(undefined, { onSuccess: () => setResetDone(true) })}>
              {t('settings.demoReset')}
            </Button>
          </Card.Actions>
        </Card>
      )}
      <Snackbar visible={resetDone} onDismiss={() => setResetDone(false)} duration={3000}>
        {t('settings.demoDone')}
      </Snackbar>
    </Screen>
  );
}

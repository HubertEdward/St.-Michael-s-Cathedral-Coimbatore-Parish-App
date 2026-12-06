import { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { printSheet } from '../printing/print';
import { intentionsSheet, type MassToPrint } from '../printing/sheet';

/** Prints the intentions for one or more Masses, each on its own page, on the parish printer. */
export function PrintIntentions({ masses, label = 'Print', mode = 'contained' }: { masses: MassToPrint[]; label?: string; mode?: 'contained' | 'contained-tonal' }) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  if (masses.length === 0) return null;
  return (
    <View style={{ gap: 4, alignItems: 'flex-start' }}>
      <Button
        icon="printer"
        mode={mode}
        loading={busy}
        disabled={busy}
        onPress={async () => {
          setBusy(true);
          setError(undefined);
          try {
            await printSheet(intentionsSheet(masses));
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
          } finally {
            setBusy(false);
          }
        }}>
        {label}
      </Button>
      {error && (
        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
          {error}
        </Text>
      )}
    </View>
  );
}

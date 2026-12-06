import { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { printSheet } from '../printing/print';
import { intentionsSheet, type MassToPrint } from '../printing/sheet';

/** Prints the intentions for one or more Masses, each on its own page, on the parish printer. */
export function PrintIntentions({ masses, label = 'Print', mode = 'contained' }: { masses: MassToPrint[]; label?: string; mode?: 'contained' | 'contained-tonal' }) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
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
          setNote(undefined);
          try {
            const result = await printSheet(intentionsSheet(masses), `Mass intentions ${masses[0].date}`);
            if (result) setNote({ text: result });
          } catch (e) {
            setNote({ text: e instanceof Error ? e.message : String(e), error: true });
          } finally {
            setBusy(false);
          }
        }}>
        {label}
      </Button>
      {note && (
        <Text variant="bodySmall" style={{ color: note.error ? theme.colors.error : theme.colors.onSurfaceVariant }}>
          {note.text}
        </Text>
      )}
    </View>
  );
}

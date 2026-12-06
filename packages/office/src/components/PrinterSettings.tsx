import type { Printer } from 'expo-print';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import { canChoosePrinter, choosePrinter, forgetPrinter, printSheet, savedPrinter } from '../printing/print';
import { testSheet } from '../printing/sheet';

/** The printer the Mass intentions print on, from this phone. The office web app prints through the browser. */
export function PrinterSettings() {
  const [printer, setPrinter] = useState<Printer | null>(null);
  const [error, setError] = useState<string>();
  useEffect(() => {
    savedPrinter().then(setPrinter);
  }, []);
  if (Platform.OS === 'web') return null;

  const run = (job: () => Promise<unknown>) => async () => {
    setError(undefined);
    try {
      await job();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Card mode="outlined">
      <Card.Title title="Printer" subtitle="For printing the Mass intentions from this phone" titleVariant="titleMedium" />
      <Card.Content style={{ gap: 8 }}>
        {canChoosePrinter ? (
          <Text variant="bodyMedium">
            {printer
              ? `Intentions print straight to ${printer.name}.`
              : 'Choose the parish printer once, and the intentions print straight to it with one tap.'}
          </Text>
        ) : (
          <Text variant="bodyMedium">
            The phone’s print window opens with the printer you used last. The first time, tap the printer name at the top of that window
            and choose the parish printer (“All printers” finds it on the parish Wi-Fi); after that it is already chosen. Print a
            test page to set it up now.
          </Text>
        )}
        {error && <Text variant="bodySmall">{error}</Text>}
      </Card.Content>
      <Card.Actions>
        {printer && (
          <Button
            onPress={run(async () => {
              await forgetPrinter();
              setPrinter(null);
            })}>
            Forget
          </Button>
        )}
        {canChoosePrinter && (
          <Button mode={printer ? 'outlined' : 'contained'} icon="printer-search" onPress={run(async () => setPrinter(await choosePrinter()))}>
            {printer ? 'Change printer' : 'Choose printer'}
          </Button>
        )}
        <Button mode={canChoosePrinter && !printer ? 'outlined' : 'contained'} icon="printer" onPress={run(() => printSheet(testSheet))}>
          Test page
        </Button>
      </Card.Actions>
    </Card>
  );
}

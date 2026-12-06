import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Button, Card, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import {
  canChoosePrinter,
  canFindPrinter,
  choosePrinter,
  findPrinter,
  forgetPrinter,
  printSheet,
  savedPrinter,
  type SavedPrinter,
} from '../printing/print';
import { testSheet } from '../printing/sheet';

/** The printer the Mass intentions print on, from this phone. The office web app prints through the browser. */
export function PrinterSettings() {
  const theme = useTheme();
  const [printer, setPrinter] = useState<SavedPrinter | null>(null);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean }>();
  useEffect(() => {
    savedPrinter().then(setPrinter);
  }, []);
  if (Platform.OS === 'web') return null;

  const run = (job: () => Promise<string | undefined | void>) => async () => {
    setBusy(true);
    setNote(undefined);
    try {
      const text = await job();
      if (text) setNote({ text });
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), error: true });
    } finally {
      setBusy(false);
    }
  };

  const testPage = (
    <Button mode="contained" icon="printer" disabled={busy} onPress={run(() => printSheet(testSheet, 'Test page'))}>
      Test page
    </Button>
  );
  const forget = printer && (
    <Button
      disabled={busy}
      onPress={run(async () => {
        await forgetPrinter();
        setPrinter(null);
      })}>
      Forget
    </Button>
  );

  return (
    <Card mode="outlined">
      <Card.Title title="Printer" subtitle="For printing the Mass intentions from this phone" titleVariant="titleMedium" />
      <Card.Content style={{ gap: 8 }}>
        {printer ? (
          <Text variant="bodyMedium">
            Intentions print straight to {printer.name}
            {canFindPrinter ? ` (${printer.url.replace(/^http:\/\//, '').replace(/:631\/.*$/, '')})` : ''}, with one tap.
          </Text>
        ) : canChoosePrinter ? (
          <Text variant="bodyMedium">Choose the parish printer once, and the intentions print straight to it with one tap.</Text>
        ) : (
          <>
            <Text variant="bodyMedium">
              Type the parish printer’s Wi-Fi address, and the intentions print straight to it with one tap. Without it, the
              phone’s print window opens each time.
            </Text>
            <TextInput
              mode="outlined"
              label="Printer’s address"
              placeholder="192.168.1.20"
              value={address}
              onChangeText={setAddress}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <HelperText type="info" padding="none">
              The printer shows it under its Wi-Fi or network settings, or on the network page it prints. Ask whoever looks after
              the Wi-Fi router to reserve that address for the printer, so it stays the same.
            </HelperText>
          </>
        )}
        {note && (
          <Text variant="bodyMedium" style={{ color: note.error ? theme.colors.error : theme.colors.onSurface }}>
            {note.text}
          </Text>
        )}
      </Card.Content>
      <Card.Actions>
        {forget}
        {canChoosePrinter && (
          <Button mode={printer ? 'outlined' : 'contained'} icon="printer-search" disabled={busy} onPress={run(async () => setPrinter(await choosePrinter()))}>
            {printer ? 'Change printer' : 'Choose printer'}
          </Button>
        )}
        {canFindPrinter && !printer && (
          <Button
            mode="contained"
            icon="printer-search"
            loading={busy}
            disabled={busy || !address.trim()}
            onPress={run(async () => {
              const found = await findPrinter(address);
              setPrinter(found);
              return `Found ${found.name} (${found.state}). Print a test page to check.`;
            })}>
            Find printer
          </Button>
        )}
        {(printer || !canChoosePrinter) && testPage}
      </Card.Actions>
    </Card>
  );
}

// Printing from the phone (expo-print). On an iPhone the office chooses the parish printer once and every
// sheet goes straight to it. Android has no way for an app to name the printer: the system's print window
// opens with the printer used last already chosen, so after the first time it is one more tap.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Print from 'expo-print';
import { Platform } from 'react-native';

const PRINTER_KEY = 'office.printer';

/** A4 at 72 points to the inch. */
const A4 = { width: 595, height: 842 };

/** Whether the app can keep a printer of its own and print to it without asking (iOS only). */
export const canChoosePrinter = Platform.OS === 'ios';

export async function savedPrinter(): Promise<Print.Printer | null> {
  if (!canChoosePrinter) return null;
  const raw = await AsyncStorage.getItem(PRINTER_KEY);
  return raw ? (JSON.parse(raw) as Print.Printer) : null;
}

/** Asks for the parish printer and keeps it on this phone. */
export async function choosePrinter(): Promise<Print.Printer> {
  const printer = await Print.selectPrinterAsync();
  await AsyncStorage.setItem(PRINTER_KEY, JSON.stringify(printer));
  return printer;
}

export const forgetPrinter = () => AsyncStorage.removeItem(PRINTER_KEY);

/** Prints a sheet on A4, to the saved printer when there is one. */
export async function printSheet(html: string) {
  const printer = await savedPrinter();
  await Print.printAsync({ html, ...A4, printerUrl: printer?.url });
}

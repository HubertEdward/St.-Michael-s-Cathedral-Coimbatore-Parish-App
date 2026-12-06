// Printing from the phone, on the parish printer the office set up on this phone.
// - iPhone: the printer is chosen once with AirPrint's picker, and expo-print sends sheets straight to it.
// - Android: no app can name the printer to the system's print window, so the app speaks IPP to the printer's
//   Wi-Fi address itself: the sheet is made into a PDF (expo-print) and sent as a print job. If the printer
//   does not answer (the phone is off the parish Wi-Fi, the printer is off), the print window opens instead.
//   Reaching the local network needs no permission while the app targets Android 16 (API 36); from API 37 it
//   will need ACCESS_LOCAL_NETWORK, asked at runtime. IPP is plain HTTP, allowed by usesCleartextTraffic.
// - Without a printer set up, the system's print window opens, with the last printer used already chosen.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Print from 'expo-print';
import { Platform } from 'react-native';

import { printJobRequest, printerAttributesRequest, printerStates, printerUri, printerUrls, readResponse, type IppResponse } from './ipp';

/** The parish printer on this phone: an AirPrint URL on an iPhone, the printer's IPP address on Android. */
export interface SavedPrinter {
  name: string;
  url: string;
}

const PRINTER_KEY = 'office.printer';

/** A4 at 72 points to the inch. */
const A4 = { width: 595, height: 842 };

/** iPhone: the printer is chosen from AirPrint's list. */
export const canChoosePrinter = Platform.OS === 'ios';
/** Android: the printer is found at the Wi-Fi address the office types. */
export const canFindPrinter = Platform.OS === 'android';

export async function savedPrinter(): Promise<SavedPrinter | null> {
  if (Platform.OS === 'web') return null;
  const raw = await AsyncStorage.getItem(PRINTER_KEY);
  return raw ? (JSON.parse(raw) as SavedPrinter) : null;
}

const keep = (printer: SavedPrinter) => AsyncStorage.setItem(PRINTER_KEY, JSON.stringify(printer));

export const forgetPrinter = () => AsyncStorage.removeItem(PRINTER_KEY);

/** iPhone: asks for the parish printer and keeps it on this phone. */
export async function choosePrinter(): Promise<SavedPrinter> {
  const { name, url } = await Print.selectPrinterAsync();
  await keep({ name, url });
  return { name, url };
}

class Unreachable extends Error {}

/** Posts one IPP request; the printer answers with IPP in the body of a 200. */
function post(url: string, body: Uint8Array, timeout: number): Promise<IppResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.responseType = 'arraybuffer';
    xhr.timeout = timeout;
    xhr.setRequestHeader('Content-Type', 'application/ipp');
    xhr.onload = () => {
      if (xhr.status !== 200) return reject(new Error(`The printer refused (HTTP ${xhr.status}).`));
      try {
        resolve(readResponse(new Uint8Array(xhr.response as ArrayBuffer)));
      } catch (e) {
        reject(e);
      }
    };
    xhr.onerror = () => reject(new Unreachable());
    xhr.ontimeout = () => reject(new Unreachable());
    xhr.send(body);
  });
}

const first = (answer: IppResponse, name: string) => answer.attributes[name]?.[0];

/** What the printer says about itself, for the office to see it is the right one and ready. */
export interface FoundPrinter extends SavedPrinter {
  state: string;
}

/**
 * Android: finds the IPP printer at a Wi-Fi address, checks that it takes PDF, and keeps it on this phone.
 * Throws with a message for the office when it cannot.
 */
export async function findPrinter(address: string): Promise<FoundPrinter> {
  const urls = printerUrls(address);
  if (urls.length === 0) throw new Error('Type the printer’s address, for example 192.168.1.20.');
  let refused: unknown;
  for (const url of urls) {
    let answer: IppResponse;
    try {
      answer = await post(url, printerAttributesRequest(printerUri(url)), 6000);
    } catch (e) {
      if (e instanceof Unreachable)
        throw new Error(`Nothing answered at ${address.trim()}. Check the address, and that this phone is on the same Wi-Fi as the printer.`);
      refused = e;
      continue;
    }
    if (!answer.ok) continue;
    const formats = answer.attributes['document-format-supported'] ?? [];
    if (!formats.includes('application/pdf'))
      throw new Error('This printer does not take PDF documents, so it cannot print from the app directly. Leave the address empty to use the print window.');
    const name = String(first(answer, 'printer-info') || first(answer, 'printer-make-and-model') || address.trim());
    const reasons = (answer.attributes['printer-state-reasons'] ?? []).filter((r) => r !== 'none');
    const state = [printerStates[Number(first(answer, 'printer-state'))] ?? 'ready', ...reasons].join(', ');
    const printer = { name, url };
    await keep(printer);
    return { ...printer, state };
  }
  throw refused instanceof Error ? refused : new Error('A device answered at that address, but not as a printer.');
}

/** Sends a sheet to the printer as a PDF print job. */
async function sendToPrinter(printer: SavedPrinter, html: string, jobName: string) {
  const { base64 } = await Print.printToFileAsync({ html, ...A4, base64: true });
  const document = Uint8Array.from(atob(base64 ?? ''), (c) => c.charCodeAt(0));
  const request = printJobRequest({ printerUri: printerUri(printer.url), user: 'Parish office', jobName, format: 'application/pdf', document });
  const answer = await post(printer.url, request, 30000);
  if (!answer.ok) throw new Error(String(first(answer, 'status-message') ?? `The printer refused the sheet (IPP ${answer.status.toString(16)}).`));
}

/**
 * Prints a sheet on A4 to the parish printer when this phone has one, or through the print window. Returns
 * what happened, for the office to read.
 */
export async function printSheet(html: string, jobName: string): Promise<string | undefined> {
  const printer = await savedPrinter();
  if (printer && canFindPrinter) {
    try {
      await sendToPrinter(printer, html, jobName);
      return `Sent to ${printer.name}.`;
    } catch (e) {
      await Print.printAsync({ html, ...A4 });
      const why = e instanceof Unreachable ? 'did not answer' : `refused it (“${e instanceof Error ? e.message : String(e)}”)`;
      return `${printer.name} ${why}, so the print window opened instead. Is this phone on the parish Wi-Fi?`;
    }
  }
  await Print.printAsync({ html, ...A4, printerUrl: canChoosePrinter ? printer?.url : undefined });
  return printer && canChoosePrinter ? `Sent to ${printer.name}.` : undefined;
}

// Printing in the office web app: the sheet opens in a new tab and the browser's print window prints it to
// the computer's printer (the browser keeps the last printer chosen). Printers are set up on phones only.
import type { FoundPrinter, SavedPrinter } from './print';

export const canChoosePrinter = false;
export const canFindPrinter = false;

export const savedPrinter = async (): Promise<SavedPrinter | null> => null;
export const forgetPrinter = async () => {};

export async function choosePrinter(): Promise<SavedPrinter> {
  throw new Error('The browser chooses the printer.');
}

export async function findPrinter(): Promise<FoundPrinter> {
  throw new Error('The browser chooses the printer.');
}

export async function printSheet(html: string, _jobName: string): Promise<string | undefined> {
  const page = window.open('', '_blank');
  if (!page) return 'The browser blocked the print tab. Allow pop-ups for this site and try again.';
  page.document.write(html);
  page.document.close();
  page.print();
  return undefined;
}

// Printing in the office web app: the sheet opens in a new tab and the browser's print window prints it to
// the computer's printer (the browser keeps the last printer chosen).
type Printer = { name: string; url: string };

export const canChoosePrinter = false;

export const savedPrinter = async (): Promise<Printer | null> => null;

export async function choosePrinter(): Promise<Printer> {
  throw new Error('The browser chooses the printer.');
}

export const forgetPrinter = async () => {};

export async function printSheet(html: string) {
  const page = window.open('', '_blank');
  if (!page) return;
  page.document.write(html);
  page.document.close();
  page.print();
}

// The Internet Printing Protocol (RFC 8010/8011), as far as the office needs it: asking a Wi-Fi printer what it
// is and whether it takes PDF (Get-Printer-Attributes), and sending it a PDF (Print-Job). Every network printer
// sold for years speaks it, on port 631. Pure byte work, so it runs (and is tested) anywhere.

const OPERATION = { printJob: 0x0002, getPrinterAttributes: 0x000b };

const TAG = {
  operationAttributes: 0x01,
  end: 0x03,
  integer: 0x21,
  boolean: 0x22,
  enum: 0x23,
  textWithLanguage: 0x35,
  nameWithLanguage: 0x36,
  name: 0x42,
  keyword: 0x44,
  uri: 0x45,
  charset: 0x47,
  naturalLanguage: 0x48,
  mimeMediaType: 0x49,
};

export function utf8Encode(text: string): number[] {
  const bytes: number[] = [];
  for (const char of text) {
    const c = char.codePointAt(0)!;
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return bytes;
}

export function utf8Decode(bytes: Uint8Array): string {
  let text = '';
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i];
    const size = b < 0x80 ? 1 : b < 0xe0 ? 2 : b < 0xf0 ? 3 : 4;
    let c = size === 1 ? b : b & (0xff >> (size + 1));
    for (let k = 1; k < size; k++) c = (c << 6) | (bytes[i + k] & 63);
    text += String.fromCodePoint(c);
    i += size;
  }
  return text;
}

/** Writes an IPP request's header and operation attributes, ending with end-of-attributes. */
class Request {
  private bytes: number[] = [];

  constructor(operation: number, requestId: number) {
    // Version 1.1, which every IPP printer accepts.
    this.bytes.push(1, 1, operation >> 8, operation & 0xff, ...int32(requestId), TAG.operationAttributes);
  }

  attribute(tag: number, name: string, ...values: string[]) {
    values.forEach((value, i) => {
      const n = i === 0 ? utf8Encode(name) : [];
      const v = utf8Encode(value);
      this.bytes.push(tag, ...int16(n.length), ...n, ...int16(v.length), ...v);
    });
    return this;
  }

  done() {
    return new Uint8Array([...this.bytes, TAG.end]);
  }
}

const int16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const int32 = (n: number) => [(n >>> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];

function begin(operation: number, printerUri: string, requestId: number) {
  return new Request(operation, requestId)
    .attribute(TAG.charset, 'attributes-charset', 'utf-8')
    .attribute(TAG.naturalLanguage, 'attributes-natural-language', 'en')
    .attribute(TAG.uri, 'printer-uri', printerUri);
}

/** The attributes the office looks at: what the printer is called, whether it is ready, and what it prints. */
export const printerQuestions = [
  'printer-make-and-model',
  'printer-info',
  'printer-state',
  'printer-state-reasons',
  'document-format-supported',
];

export function printerAttributesRequest(printerUri: string, requestId = 1) {
  return begin(OPERATION.getPrinterAttributes, printerUri, requestId)
    .attribute(TAG.keyword, 'requested-attributes', ...printerQuestions)
    .done();
}

/** A Print-Job request: the header, then the document's bytes. */
export function printJobRequest(
  { printerUri, user, jobName, format, document }: { printerUri: string; user: string; jobName: string; format: string; document: Uint8Array },
  requestId = 1,
) {
  const header = begin(OPERATION.printJob, printerUri, requestId)
    .attribute(TAG.name, 'requesting-user-name', user)
    .attribute(TAG.name, 'job-name', jobName)
    .attribute(TAG.mimeMediaType, 'document-format', format)
    .done();
  const request = new Uint8Array(header.length + document.length);
  request.set(header);
  request.set(document, header.length);
  return request;
}

export type IppValue = string | number | boolean;

export interface IppResponse {
  /** The status code: 0x0000 to 0x00FF is success. */
  status: number;
  ok: boolean;
  /** Every attribute the printer sent, by name, with all its values; values the office never reads are left out. */
  attributes: Record<string, IppValue[]>;
}

export function readResponse(bytes: Uint8Array): IppResponse {
  if (bytes.length < 8) throw new Error('The printer did not answer in IPP.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const status = view.getUint16(2);
  const attributes: Record<string, IppValue[]> = {};
  let name = '';
  let i = 8;
  while (i < bytes.length) {
    const tag = bytes[i++];
    if (tag === TAG.end) break;
    if (tag < 0x10) continue; // the start of another group of attributes
    const nameLength = view.getUint16(i);
    i += 2;
    if (nameLength > 0) name = utf8Decode(bytes.subarray(i, i + nameLength));
    i += nameLength;
    const valueLength = view.getUint16(i);
    i += 2;
    const value = bytes.subarray(i, i + valueLength);
    i += valueLength;
    const decoded = decode(tag, value);
    if (decoded !== undefined) (attributes[name] ??= []).push(decoded);
  }
  return { status, ok: status < 0x0100, attributes };
}

function decode(tag: number, value: Uint8Array): IppValue | undefined {
  const view = new DataView(value.buffer, value.byteOffset, value.byteLength);
  if ((tag === TAG.integer || tag === TAG.enum) && value.length === 4) return view.getInt32(0);
  if (tag === TAG.boolean && value.length === 1) return value[0] !== 0;
  if (tag === TAG.textWithLanguage || tag === TAG.nameWithLanguage) {
    const languageLength = view.getUint16(0);
    const textLength = view.getUint16(2 + languageLength);
    return utf8Decode(value.subarray(4 + languageLength, 4 + languageLength + textLength));
  }
  if (tag >= 0x41 && tag <= 0x49) return utf8Decode(value);
  return undefined;
}

/** printer-state: 3 idle, 4 printing, 5 stopped. */
export const printerStates: Record<number, string> = { 3: 'ready', 4: 'printing', 5: 'stopped' };

/**
 * Where to send IPP for an address the office typed: "192.168.1.20", "192.168.1.20:631", or a whole printer URI
 * ("ipp://office-printer.local/ipp/print"). Without a path, the paths printers commonly use, most common first.
 * IPP travels over plain HTTP; the printer-uri inside the request names the same place with ipp://.
 */
export function printerUrls(address: string): string[] {
  const text = address.trim().replace(/^(ipps?|https?):\/\//i, '');
  const slash = text.indexOf('/');
  const host = slash < 0 ? text : text.slice(0, slash);
  if (!host) return [];
  const withPort = host.includes(':') ? host : `${host}:631`;
  const paths = slash < 0 || slash === text.length - 1 ? ['/ipp/print', '/ipp', '/ipp/printer'] : [text.slice(slash)];
  return paths.map((path) => `http://${withPort}${path}`);
}

export const printerUri = (url: string) => url.replace(/^http:/, 'ipp:');

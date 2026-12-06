import assert from 'node:assert/strict';
import { test } from 'node:test';

import { printJobRequest, printerAttributesRequest, printerUri, printerUrls, readResponse, utf8Decode, utf8Encode } from './ipp.ts';

const hex = (bytes: Uint8Array | number[]) => Buffer.from(bytes).toString('hex');

test('UTF-8 matches the platform for English and Tamil', () => {
  for (const text of ['Mass intentions', 'திருப்பலி கருத்துகள்', 'Late Antony Raj ✝', '😀']) {
    assert.equal(hex(utf8Encode(text)), Buffer.from(text, 'utf8').toString('hex'));
    assert.equal(utf8Decode(new Uint8Array(Buffer.from(text, 'utf8'))), text);
  }
});

test('Get-Printer-Attributes is encoded as RFC 8010 lays it out', () => {
  const bytes = printerAttributesRequest('ipp://192.168.1.20:631/ipp/print', 7);
  // version 1.1, operation 0x000B, request id 7, operation attributes
  assert.equal(hex(bytes.subarray(0, 9)), '0101000b0000000701');
  // attributes-charset utf-8
  assert.equal(hex(bytes.subarray(9, 9 + 1 + 2 + 18 + 2 + 5)), '470012' + Buffer.from('attributes-charset').toString('hex') + '0005' + Buffer.from('utf-8').toString('hex'));
  // requested-attributes: the first value named, the others with an empty name
  const text = Buffer.from(bytes).toString('latin1');
  assert.ok(text.includes('\x44\x00\x14requested-attributes\x00\x16printer-make-and-model\x44\x00\x00\x00\x0cprinter-info'));
  assert.equal(bytes[bytes.length - 1], 0x03);
});

test('Print-Job puts the document after end-of-attributes', () => {
  const document = new Uint8Array(Buffer.from('%PDF-1.4 sample'));
  const bytes = printJobRequest({ printerUri: 'ipp://printer/ipp/print', user: 'Parish office', jobName: 'Mass intentions', format: 'application/pdf', document });
  assert.equal(hex(bytes.subarray(2, 4)), '0002');
  const text = Buffer.from(bytes).toString('latin1');
  assert.ok(text.includes('\x49\x00\x0fdocument-format\x00\x0fapplication/pdf\x03%PDF-1.4 sample'));
  assert.ok(text.endsWith('%PDF-1.4 sample'));
});

/** A printer's answer, written the way printers write it. */
function response(status: number, attributes: [number, string, Buffer][]) {
  const parts: Buffer[] = [Buffer.from([2, 0, status >> 8, status & 0xff, 0, 0, 0, 1, 0x01])];
  parts.push(Buffer.from([0x04])); // printer-attributes group
  for (const [tag, name, value] of attributes) {
    const n = Buffer.from(name);
    parts.push(Buffer.from([tag, n.length >> 8, n.length & 0xff]), n, Buffer.from([value.length >> 8, value.length & 0xff]), value);
  }
  parts.push(Buffer.from([0x03]));
  return new Uint8Array(Buffer.concat(parts));
}

test('a printer’s answer is read into attributes, with every value of each', () => {
  const int = (n: number) => Buffer.from([0, 0, 0, n]);
  const answer = response(0x0000, [
    [0x41, 'printer-make-and-model', Buffer.from('HP Ink Tank 415')],
    [0x23, 'printer-state', int(3)],
    [0x44, 'printer-state-reasons', Buffer.from('none')],
    [0x49, 'document-format-supported', Buffer.from('application/pdf')],
    [0x49, '', Buffer.from('image/jpeg')],
    [0x34, 'media-col-default', Buffer.alloc(0)], // a collection the office does not read
    [0x4a, '', Buffer.from('media-size')],
    [0x37, '', Buffer.alloc(0)],
    [0x35, 'printer-info', Buffer.concat([Buffer.from([0, 2]), Buffer.from('ta'), Buffer.from([0, 15]), Buffer.from('Office printer!')])],
  ]);
  const { ok, status, attributes } = readResponse(answer);
  assert.equal(ok, true);
  assert.equal(status, 0);
  assert.deepEqual(attributes['printer-make-and-model'], ['HP Ink Tank 415']);
  assert.deepEqual(attributes['printer-state'], [3]);
  assert.deepEqual(attributes['document-format-supported'], ['application/pdf', 'image/jpeg']);
  assert.deepEqual(attributes['printer-info'], ['Office printer!']);
});

test('an error status is not ok', () => {
  assert.equal(readResponse(response(0x0400, [])).ok, false);
  assert.throws(() => readResponse(new Uint8Array([1, 2])));
});

test('a typed address becomes the URLs to try', () => {
  assert.deepEqual(printerUrls(' 192.168.1.20 '), ['http://192.168.1.20:631/ipp/print', 'http://192.168.1.20:631/ipp', 'http://192.168.1.20:631/ipp/printer']);
  assert.deepEqual(printerUrls('192.168.1.20:8631'), ['http://192.168.1.20:8631/ipp/print', 'http://192.168.1.20:8631/ipp', 'http://192.168.1.20:8631/ipp/printer']);
  assert.deepEqual(printerUrls('ipp://office-printer.local/ipp/port1'), ['http://office-printer.local:631/ipp/port1']);
  assert.deepEqual(printerUrls(''), []);
  assert.equal(printerUri('http://192.168.1.20:631/ipp/print'), 'ipp://192.168.1.20:631/ipp/print');
});

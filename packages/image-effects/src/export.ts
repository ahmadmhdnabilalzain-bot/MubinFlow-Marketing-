// Exports a render: PNG (own encoder over node:zlib), baseline JPEG,
// and the SVG and TXT an effect may also hold.
import { deflateSync } from 'node:zlib';
import {
  type MarketingRaster, marketingToRgba8, resize as marketingResize,
} from './raster';
import { marketingJpeg } from './jpeg';

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (const v of b) c = (CRC[(c ^ v) & 255] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** A PNG file (8-bit RGBA) of a raster. */
export function marketingPng(r: MarketingRaster): Uint8Array {
  const px = marketingToRgba8(r);
  const row = r.width * 4;
  const raw = new Uint8Array((row + 1) * r.height);
  for (let y = 0; y < r.height; y++) {
    raw.set(px.subarray(y * row, (y + 1) * row), y * (row + 1) + 1);
  }
  const head = new Uint8Array(13);
  const dv = new DataView(head.buffer);
  dv.setUint32(0, r.width); dv.setUint32(4, r.height);
  head[8] = 8; head[9] = 6;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', deflateSync(raw)),
    chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export { marketingJpeg };

/** The picture's long edge set to `edge` pixels, proportions kept (the
 * 480, 720, 1080, 1440, 4K and MAX choices of the export dialog). */
export function marketingExportAt(r: MarketingRaster, edge: number):
  MarketingRaster {
  const k = edge / Math.max(r.width, r.height);
  return marketingResize(r, Math.max(1, Math.round(r.width * k)),
    Math.max(1, Math.round(r.height * k)));
}

// Minimal PNG writer and reader (Node's zlib only, no packages).
// Writes 8-bit grey, 8-bit RGB and 16-bit grey; reads the same back
// (any filter) so tests can check what was really written. Colour
// type 6 (RGBA, as a browser screenshot may be) reads as 4 channels.
import zlib from 'node:zlib';

const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const TYPES = { 1: 0, 3: 2, 4: 6 };

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  const crc = zlib.crc32(out.subarray(4, 8 + data.length));
  out.writeUInt32BE(crc, 8 + data.length);
  return out;
}

// pix: Uint8Array (bits 8) or Uint16Array (bits 16), size*size*ch.
export function encodePng(pix, w, h, ch, bits = 8) {
  const bpp = ch * (bits / 8);
  const row = w * bpp;
  const raw = Buffer.alloc((row + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (row + 1)] = 1; // Sub filter
    const line = Buffer.alloc(row);
    if (bits === 8) {
      for (let i = 0; i < row; i++) line[i] = pix[y * row + i];
    } else {
      for (let i = 0; i < w * ch; i++) {
        line.writeUInt16BE(pix[y * w * ch + i], i * 2);
      }
    }
    for (let i = 0; i < row; i++) {
      const left = i >= bpp ? line[i - bpp] : 0;
      raw[y * (row + 1) + 1 + i] = (line[i] - left) & 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = bits;
  ihdr[9] = TYPES[ch] ?? 0;
  return Buffer.concat([SIG, chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0))]);
}

const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

function unfilter(raw, w, h, bpp) {
  const row = w * bpp;
  const out = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let i = 0; i < row; i++) {
      const x = raw[y * (row + 1) + 1 + i];
      const a = i >= bpp ? out[y * row + i - bpp] : 0;
      const b = y ? out[(y - 1) * row + i] : 0;
      const c = y && i >= bpp ? out[(y - 1) * row + i - bpp] : 0;
      const add = [0, a, b, (a + b) >> 1, paeth(a, b, c)][f];
      out[y * row + i] = (x + add) & 255;
    }
  }
  return out;
}

// Returns { width, height, channels, bits, data } (data is a Buffer
// of big-endian samples exactly as stored).
export function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIG)) throw new Error('not a PNG');
  let pos = 8;
  let hdr = null;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('latin1', pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') hdr = body;
    if (type === 'IDAT') idat.push(body);
    pos += 12 + len;
  }
  const width = hdr.readUInt32BE(0);
  const height = hdr.readUInt32BE(4);
  const bits = hdr[8];
  const channels = { 2: 3, 6: 4 }[hdr[9]] ?? 1;
  const bpp = channels * (bits / 8);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  return { width, height, channels, bits,
    data: unfilter(raw, width, height, bpp) };
}

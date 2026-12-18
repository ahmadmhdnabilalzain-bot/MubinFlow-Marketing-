// Original procedural PBR textures, written as PNG bytes. No picture
// from anywhere else is read: every value comes from a seeded noise.
import zlib from 'node:zlib';
import { MORE_KINDS } from './textures-more.mjs';

const crcTable = (b) => {
  const t = Buffer.alloc(4);
  t.writeUInt32BE(zlib.crc32(b) >>> 0);
  return t;
};

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([len, body, crcTable(body)]);
}

export function encodePng(rgb, size) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 3 + 1);
    rgb.copy(raw, row + 1, y * size * 3, (y + 1) * size * 3);
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y, seed, cell) {
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const n = (a, b) => hash(a, b, seed);
  const top = n(x0, y0) * (1 - fx) + n(x0 + 1, y0) * fx;
  const bot = n(x0, y0 + 1) * (1 - fx) + n(x0 + 1, y0 + 1) * fx;
  return top * (1 - fy) + bot * fy;
}

const KINDS = {
  grain: (x, y) => noise(x, y, 1, 4) * 0.6 + noise(x, y, 2, 1) * 0.4,
  brushed: (x, y) => noise(x * 0.12, y, 3, 1) * 0.8 + 0.1,
  weave: (x, y) =>
    ((Math.floor(x / 4) + Math.floor(y / 4)) % 2) * 0.5 +
    noise(x, y, 4, 2) * 0.4,
  speckle: (x, y) => (noise(x, y, 5, 3) > 0.72 ? 1 : 0.25),
};

export const MARKETING_TEXTURE_KINDS = [
  ...Object.keys(KINDS),
  ...Object.keys(MORE_KINDS),
];

/** Maps of a MORE_KINDS entry: colour, metal-rough and normal. */
function makeMore(kind, size) {
  const fn = MORE_KINDS[kind];
  const at = (x, y) => fn((x + size) % size, (y + size) % size, size);
  const col = Buffer.alloc(size * size * 3);
  const mr = Buffer.alloc(size * size * 3);
  const nm = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3;
      const t = at(x, y);
      col.set(t.c.map((v) => Math.round(Math.min(1, v) * 255)), i);
      mr.set([255, Math.round(t.r * 255), Math.round(t.m * 255)], i);
      const dx = (at(x + 1, y).h - at(x - 1, y).h) * 3;
      const dy = (at(x, y + 1).h - at(x, y - 1).h) * 3;
      const len = Math.hypot(dx, dy, 1);
      const px = (c) => Math.round(((c / len) * 0.5 + 0.5) * 255);
      nm.set([px(-dx), px(-dy), px(1)], i);
    }
  }
  return {
    colour: encodePng(col, size),
    mr: encodePng(mr, size),
    normal: encodePng(nm, size),
  };
}

export function makeTextures(kind, size = 128) {
  if (MORE_KINDS[kind]) return makeMore(kind, size);
  const fn = KINDS[kind];
  if (!fn) throw new Error(`unknown texture kind: ${kind}`);
  const h = (x, y) => fn((x + size) % size, (y + size) % size);
  const mr = Buffer.alloc(size * size * 3);
  const nm = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3;
      const v = h(x, y);
      mr.set([255, Math.round(150 + v * 105), 255], i);
      const dx = (h(x + 1, y) - h(x - 1, y)) * 2;
      const dy = (h(x, y + 1) - h(x, y - 1)) * 2;
      const len = Math.hypot(dx, dy, 1);
      const px = (c) => Math.round(((c / len) * 0.5 + 0.5) * 255);
      nm.set([px(-dx), px(-dy), px(1)], i);
    }
  }
  return { mr: encodePng(mr, size), normal: encodePng(nm, size) };
}

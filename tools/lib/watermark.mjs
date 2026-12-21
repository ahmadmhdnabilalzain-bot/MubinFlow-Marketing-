// Watermarks for pictures shown before they are paid for and approved
// (LEDGER 4kv). A preview carries two marks:
//  - a visible one that covers the whole picture, crosses the subject
//    and varies per copy (angle, spacing, offset, size, opacity, seeded
//    by the client and job number), with a fine texture under it;
//  - an invisible one: the client and job number, hidden in the
//    frequency domain of every preview, with a reader that recovers it.
// Neither is impossible to remove, and a screenshot is always possible.
// The aim is to make reuse not worth it and a leaked copy traceable.
import crypto from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { storeLine } from './client-store.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const need = (pkg, from) => createRequire(path.join(root, from))(pkg);
const sharp = need('sharp', 'packages/asset-pipe/package.json');
const canvasLib = need('@napi-rs/canvas', 'apps/web/package.json');

export const PREVIEW_SIDE = 1600;
export const PREVIEW_QUALITY = 70;
export const ID_LENGTH = 12;
const BITS = (ID_LENGTH + 1) * 8; // the id and a one byte check
const BLOCK = 8;
const STEP = 24; // the margin between two coefficients that carries a bit
const KEY = process.env.WATERMARK_KEY ?? 'mubinflow-preview-v1';

/** A small seeded generator: the same client and job, the same marks. */
export function rng(seed) {
  let a = crypto.createHash('sha256').update(String(seed)).digest()
    .readUInt32LE(0);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r, lo, hi) => lo + (hi - lo) * r();

// ---------- the visible mark ----------

let fonts = false;
function loadFonts() {
  if (fonts) return;
  const dir = path.join(root, 'packages', 'brand-kit', 'fonts');
  canvasLib.GlobalFonts.registerFromPath(
    path.join(dir, 'Inter-Bold.otf'), 'MarkLatin');
  canvasLib.GlobalFonts.registerFromPath(
    path.join(dir, 'NotoSansArabic-Bold.ttf'), 'MarkArabic');
  fonts = true;
}

/** The texture drawn under a copy of the mark: fine lines and specks,
 * so that removing the text with an inpainting tool leaves damage. */
function texture(ctx, r, w, h) {
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const y = between(r, -h * 0.3, h * 0.3);
    ctx.strokeStyle = `rgba(255,255,255,${between(r, 0.05, 0.11)})`;
    ctx.beginPath();
    ctx.moveTo(-w / 2, y);
    ctx.lineTo(w / 2, y + between(r, -4, 4));
    ctx.stroke();
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(0,0,0,${between(r, 0.04, 0.1)})`;
    ctx.fillRect(between(r, -w / 2, w / 2), between(r, -h / 2, h / 2),
      between(r, 1, 3), between(r, 1, 3));
  }
}

function copyOf(ctx, r, id, x, y, arabic) {
  const size = between(r, 24, 44);
  const angle = between(r, -42, -12) * Math.PI / 180;
  const alpha = between(r, 0.13, 0.23);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // The Arabic mark shows once its group has a passing gate record.
  const mark = storeLine('watermark.mark');
  const line1 = arabic ? mark.ar : mark.en;
  const rtl = arabic && mark.ar !== mark.en;
  ctx.font = `bold ${size}px ${rtl ? 'MarkArabic' : 'MarkLatin'}`;
  if (rtl) ctx.direction = 'rtl';
  const w = Math.max(ctx.measureText(line1).width, size * 9);
  texture(ctx, r, w * 1.15, size * 2.8);
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(2, size / 9);
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.fillStyle = '#ffffff';
  ctx.strokeText(line1, 0, -size * 0.55);
  ctx.fillText(line1, 0, -size * 0.55);
  ctx.direction = 'ltr';
  ctx.font = `bold ${size * 0.62}px MarkLatin`;
  ctx.strokeText(id, 0, size * 0.62);
  ctx.fillText(id, 0, size * 0.62);
  ctx.restore();
}

/** A transparent layer, w by h, holding the visible mark over all of it. */
export function visibleLayer(w, h, id, seed = id) {
  loadFonts();
  const r = rng(`${seed}:visible`);
  const cv = canvasLib.createCanvas(w, h);
  const ctx = cv.getContext('2d');
  const cell = between(r, 230, 290);
  const offX = between(r, 0, cell);
  const offY = between(r, 0, cell);
  let n = 0;
  for (let y = -cell + offY; y < h + cell; y += cell * between(r, 0.8, 1.2)) {
    for (let x = -cell + offX; x < w + cell; x += cell * between(r, 0.8, 1.3)) {
      copyOf(ctx, r, id, x + between(r, -60, 60), y + between(r, -50, 50),
        n++ % 2 === 1);
    }
  }
  return { png: cv.toBuffer('image/png'), copies: n };
}

// ---------- the invisible mark ----------

const cos = Array.from({ length: BLOCK }, (_u, u) =>
  Array.from({ length: BLOCK }, (_x, x) =>
    Math.cos(((2 * x + 1) * u * Math.PI) / (2 * BLOCK))));
const alpha = (u) => Math.sqrt((u === 0 ? 1 : 2) / BLOCK);
const C1 = [2, 1];
const C2 = [1, 2];

const basis = (u, v, x, y) => alpha(u) * alpha(v) * cos[u][x] * cos[v][y];
const BASIS1 = Array.from({ length: 64 }, (_i, k) =>
  basis(C1[0], C1[1], k % 8, Math.floor(k / 8)));
const BASIS2 = Array.from({ length: 64 }, (_i, k) =>
  basis(C2[0], C2[1], k % 8, Math.floor(k / 8)));

/** The payload as bits: the id padded to ID_LENGTH, and a check byte. */
export function payloadBits(id) {
  if (!/^[\x20-\x7e]{1,12}$/.test(id)) {
    throw new Error(`id must be 1 to ${ID_LENGTH} printable ASCII characters`);
  }
  const bytes = Buffer.from(id.padEnd(ID_LENGTH, ' '), 'latin1');
  const check = bytes.reduce((a, b) => (a * 31 + b) & 255, 7);
  return [...bytes, check].flatMap((b) =>
    Array.from({ length: 8 }, (_x, i) => (b >> (7 - i)) & 1));
}

/** The id from bits, or null when the check byte does not match. */
export function bitsPayload(bits) {
  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    bytes.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
  }
  const check = bytes.slice(0, ID_LENGTH)
    .reduce((a, b) => (a * 31 + b) & 255, 7);
  if (check !== bytes[ID_LENGTH]) return null;
  return Buffer.from(bytes.slice(0, ID_LENGTH)).toString('latin1').trimEnd();
}

/** Which bit each block carries: a fixed shuffle under the key. */
function plan(blocks) {
  const r = rng(KEY);
  const order = Array.from({ length: blocks }, (_x, i) => i);
  for (let i = blocks - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const bitOf = new Array(blocks);
  order.forEach((block, k) => { bitOf[block] = k % BITS; });
  return bitOf;
}

const luma = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

function coef(d, w, bx, by, ch, [u, v]) {
  let s = 0;
  for (let y = 0; y < BLOCK; y++) {
    for (let x = 0; x < BLOCK; x++) {
      const i = ((by * BLOCK + y) * w + bx * BLOCK + x) * ch;
      s += luma(d, i) * basis(u, v, x, y);
    }
  }
  return s;
}

/** Hides the id in raw pixels (RGB or RGBA, w by h), in place. */
export function embed(d, w, h, ch, id) {
  const bits = payloadBits(id);
  const nx = Math.floor(w / BLOCK);
  const ny = Math.floor(h / BLOCK);
  const bitOf = plan(nx * ny);
  for (let by = 0; by < ny; by++) {
    for (let bx = 0; bx < nx; bx++) {
      const bit = bits[bitOf[by * nx + bx]];
      const diff = coef(d, w, bx, by, ch, C1) - coef(d, w, bx, by, ch, C2);
      const want = bit ? STEP : -STEP;
      if (bit ? diff >= want : diff <= want) continue;
      const a = (want - diff) / 2;
      for (let k = 0; k < 64; k++) {
        const i = ((by * BLOCK + Math.floor(k / 8)) * w + bx * BLOCK
          + (k % 8)) * ch;
        const dv = a * (BASIS1[k] - BASIS2[k]);
        for (let c = 0; c < 3; c++) {
          d[i + c] = Math.max(0, Math.min(255, Math.round(d[i + c] + dv)));
        }
      }
    }
  }
}

/** Reads the id from raw pixels the same shape as the preview's. */
export function extract(d, w, h, ch) {
  const nx = Math.floor(w / BLOCK);
  const ny = Math.floor(h / BLOCK);
  const bitOf = plan(nx * ny);
  const sums = new Array(BITS).fill(0);
  for (let by = 0; by < ny; by++) {
    for (let bx = 0; bx < nx; bx++) {
      sums[bitOf[by * nx + bx]] += coef(d, w, bx, by, ch, C1)
        - coef(d, w, bx, by, ch, C2);
    }
  }
  return bitsPayload(sums.map((s) => (s > 0 ? 1 : 0)));
}

// ---------- the preview and its reader ----------

/** Makes the preview of a picture: scaled to 1600 px on its longest side,
 * the visible and the invisible mark, JPEG at about 70. Returns bytes.
 * The input is only read. */
export async function makePreview(input, id, seed = id) {
  const base = sharp(input).rotate()
    .resize(PREVIEW_SIDE, PREVIEW_SIDE, { fit: 'inside' });
  const { data, info } = await base.removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const layer = visibleLayer(info.width, info.height, id, seed);
  const flat = await sharp(data, { raw: { width: info.width,
    height: info.height, channels: 3 } })
    .composite([{ input: layer.png }]).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  embed(flat.data, info.width, info.height, 3, id);
  const jpeg = await sharp(flat.data, { raw: { width: info.width,
    height: info.height, channels: 3 } })
    .jpeg({ quality: PREVIEW_QUALITY }).toBuffer();
  return { jpeg, width: info.width, height: info.height,
    copies: layer.copies };
}

/** Recovers the client and job number from a preview, even after a
 * JPEG re-save or a resize. Returns null where it finds none. */
export async function readMark(input) {
  const { data, info } = await sharp(input).rotate()
    .resize(PREVIEW_SIDE, PREVIEW_SIDE, { fit: 'inside' })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return extract(data, info.width, info.height, 3);
}

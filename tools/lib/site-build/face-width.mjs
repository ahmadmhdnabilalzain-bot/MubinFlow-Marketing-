// The average letter width of a typeface, in ems, read from its own file
// (TrueType or WOFF2): what a headline is sized by.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DISPLAY } from '../site-fonts.mjs';

// how often each letter stands in running words, per thousand
const EN = { ' ': 180, e: 100, t: 72, a: 65, o: 60, i: 57, n: 56, s: 52,
  r: 50, h: 40, l: 33, d: 32, c: 27, u: 23, m: 20, f: 18, p: 16, g: 16,
  w: 17, y: 15, b: 12, v: 8, k: 5, x: 2, j: 1, q: 1, z: 1 };
const AR = { ' ': 180, ا: 125, ل: 115, ي: 70, م: 60, و: 55, ن: 45, ت: 40,
  ر: 35, ب: 35, ة: 30, ع: 30, ه: 25, د: 25, ك: 25, ف: 22, س: 22, ق: 20,
  ح: 18, أ: 30, ج: 10, ص: 10, ش: 10 };

// the table names WOFF2 writes as a number
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2',
  'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT',
  'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx',
  'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC',
  'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln',
  'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar',
  'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc',
  'Feat', 'Sill'];

function sfnt(b) {
  const out = {};
  for (let i = 0; i < b.readUInt16BE(4); i += 1) {
    const at = 12 + i * 16;
    const from = b.readUInt32BE(at + 8);
    out[b.toString('latin1', at, at + 4)] = b.subarray(from,
      from + b.readUInt32BE(at + 12));
  }
  return out;
}

function woff2(b) {
  let at = 48;
  const number = () => {
    let n = 0;
    for (;;) {
      const byte = b[at++];
      n = n * 128 + (byte & 127);
      if (byte < 128) return n;
    }
  };
  const rows = [];
  for (let i = 0; i < b.readUInt16BE(12); i += 1) {
    const flags = b[at++];
    let tag = KNOWN[flags & 63];
    if ((flags & 63) === 63) tag = b.toString('latin1', at, at += 4);
    const length = number();
    const kind = flags >> 6;
    // glyf and loca are changed by kind 0, any other table by the rest
    const changed = ['glyf', 'loca'].includes(tag) ? kind !== 3 : kind !== 0;
    rows.push({ tag, length: changed ? number() : length, changed });
  }
  const data = zlib.brotliDecompressSync(b.subarray(at,
    at + b.readUInt32BE(20)));
  let from = 0;
  return Object.fromEntries(rows.map((r) => [r.tag,
    Object.assign(data.subarray(from, from += r.length),
      { changed: r.changed })]));
}

/** The glyph of a character by the Unicode map, or 0. */
function glyphOf(cmap, code) {
  for (let i = 0; i < cmap.readUInt16BE(2); i += 1) {
    const s = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    if (s.readUInt16BE(0) !== 4) continue;
    const segs = s.readUInt16BE(6) / 2;
    for (let n = 0; n < segs; n += 1) {
      const end = s.readUInt16BE(14 + n * 2);
      const start = s.readUInt16BE(16 + segs * 2 + n * 2);
      if (code > end || code < start) continue;
      const delta = s.readInt16BE(16 + segs * 4 + n * 2);
      const where = 16 + segs * 6 + n * 2;
      const offset = s.readUInt16BE(where);
      if (!offset) return (code + delta) & 0xffff;
      const g = s.readUInt16BE(where + offset + (code - start) * 2);
      return g ? (g + delta) & 0xffff : 0;
    }
  }
  return 0;
}

/** Ems per letter of running words in `lang` ('en' or 'ar'). */
export function faceWidth(file, lang = 'en') {
  const b = fs.readFileSync(file);
  const t = b.toString('latin1', 0, 4) === 'wOF2' ? woff2(b) : sfnt(b);
  if (t.hmtx.changed) throw new Error(`${file}: widths are stored packed`);
  const many = t.hhea.readUInt16BE(34);
  const advance = (g) => t.hmtx.readUInt16BE(Math.min(g, many - 1) * 4);
  let sum = 0;
  let count = 0;
  for (const [ch, often] of Object.entries(lang === 'ar' ? AR : EN)) {
    const glyph = glyphOf(t.cmap, ch.codePointAt(0))
      || (ch === ' ' ? glyphOf(t.cmap, 160) : 0);
    if (!glyph) continue;
    sum += advance(glyph) * often;
    count += often;
  }
  return sum / count / t.head.readUInt16BE(18);
}

const FILED = path.join(path.dirname(new URL(import.meta.url).pathname),
  '../site-fonts');
const filed = (name) => path.join(FILED, `${name}.woff2`);
const TEXT = { en: 'inter-latin-600', ar: 'ibm-plex-sans-arabic-arabic-600' };
const headOf = (lang, direction) => filed(DISPLAY[direction]
  ?.[lang === 'ar' ? 1 : 0]?.[1] ?? TEXT[lang]);
const widest = new Map();

/** The widest of the faces a headline is filed in: what the sizes of the
 * first screen were drawn for. */
function ceiling(lang) {
  if (!widest.has(lang)) {
    widest.set(lang, Math.max(...[undefined, ...Object.keys(DISPLAY)]
      .map((d) => faceWidth(headOf(lang, d), lang))));
  }
  return widest.get(lang);
}

/** How much wider than those a headline's face runs; 1 for any of them,
 * so their pages keep their look. `face`: another face's file. */
export function wideOf(lang, direction, face) {
  const width = faceWidth(face ?? headOf(lang, direction), lang);
  return Math.max(1, Math.round(width / ceiling(lang) * 1000) / 1000);
}

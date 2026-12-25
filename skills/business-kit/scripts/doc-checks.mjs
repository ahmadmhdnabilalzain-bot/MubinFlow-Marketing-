#!/usr/bin/env node
// Checks a document designer makes before a catalogue, report, menu or
// template leaves the studio. Lengths in millimetres, sizes in points.
//   scale    <basePt> <ratio> [--up 4] [--down 2]
//   contrast <fgHex> <bgHex>
//   cpl      <columnMm> <pt> [--factor 0.5]
//   ppi      <pxW> <pxH> <mmW> <mmH>
//   pages    <items> <perPage> [--front 0] [--back 0]
//   dv       <kcal> [--ref 2000]
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`bad ${name}: ${v}`);
  return n;
};

// A modular scale: base times ratio to a whole-number power.
export function scale(base, ratio, up = 4, down = 2) {
  if (base <= 0 || ratio <= 1) throw new Error('base > 0, ratio > 1');
  const out = [];
  for (let i = -down; i <= up; i++) {
    out.push({ step: i, pt: Math.round(base * ratio ** i * 10) / 10 });
  }
  return out;
}

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
function luminance(hex) {
  let h = String(hex).replace('#', '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`bad colour: ${hex}`);
  const n = parseInt(h, 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// WCAG 2.2 contrast ratio; 4.5 body, 3 large text and UI parts.
export function contrast(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  const ratio = Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
  return { ratio, body: ratio >= 4.5, large: ratio >= 3, ui: ratio >= 3 };
}

// Characters per line: column width over average glyph width (factor x pt).
export function cpl(columnMm, pt, factor = 0.5) {
  if (columnMm <= 0 || pt <= 0 || factor <= 0) throw new Error('positive');
  const glyphMm = (pt * factor * 25.4) / 72;
  const chars = Math.round(columnMm / glyphMm);
  return { chars, inRange: chars >= 45 && chars <= 75 };
}

// Effective resolution of a placed image.
export function ppi(pxW, pxH, mmW, mmH) {
  if (mmW <= 0 || mmH <= 0) throw new Error('size must be positive');
  const w = pxW / (mmW / 25.4);
  const h = pxH / (mmH / 25.4);
  const eff = Math.round(Math.min(w, h));
  return { ppi: eff, print300: eff >= 300, usable150: eff >= 150 };
}

// Page count for a stitched or bound catalogue, in multiples of 4.
export function pages(items, perPage, front = 0, back = 0) {
  if (!Number.isInteger(items) || items < 0) throw new Error('items');
  if (perPage <= 0) throw new Error('perPage must be above 0');
  const body = Math.ceil(items / perPage);
  const raw = body + front + back;
  const total = Math.max(4, Math.ceil(raw / 4) * 4);
  return { body, raw, total, blanks: total - raw };
}

// Share of a daily reference (DM guide: 2000 kcal for adults).
export function dv(kcal, ref = 2000) {
  if (ref <= 0) throw new Error('ref must be above 0');
  return { percent: Math.round((kcal / ref) * 100) };
}

const flag = (args, name, d) => {
  const i = args.indexOf(name);
  return i < 0 ? d : num(args[i + 1], name);
};

export function run(args) {
  const [cmd, ...a] = args;
  if (cmd === 'scale') {
    return scale(num(a[0], 'base'), num(a[1], 'ratio'),
      flag(a, '--up', 4), flag(a, '--down', 2));
  }
  if (cmd === 'contrast') return contrast(a[0], a[1]);
  if (cmd === 'cpl') {
    return cpl(num(a[0], 'mm'), num(a[1], 'pt'), flag(a, '--factor', 0.5));
  }
  if (cmd === 'ppi') return ppi(...a.slice(0, 4).map((v) => num(v, 'n')));
  if (cmd === 'pages') {
    return pages(num(a[0], 'items'), num(a[1], 'perPage'),
      flag(a, '--front', 0), flag(a, '--back', 0));
  }
  if (cmd === 'dv') return dv(num(a[0], 'kcal'), flag(a, '--ref', 2000));
  throw new Error('commands: scale contrast cpl ppi pages dv');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 1));
  } catch (e) {
    console.error(`doc-checks: ${e.message}`);
    process.exit(1);
  }
}

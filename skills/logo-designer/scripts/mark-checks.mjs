#!/usr/bin/env node
// Five checks a senior mark designer makes before a mark leaves.
//   contrast <hex> <hex>            WCAG 2.2 ratio and what it passes
//   letter <metres> [--use shop|site|vehicle|billboard] [--arabic]
//                                   letter height to read at a distance
//   glance <kmh> [--seconds 3]      distance covered in one glance
//   similar <nameA> <nameB>         look-alike screen, Latin or Arabic
//   nice <class | word>             Nice class heading, or classes to try
// A screen, never a search of any register and never legal advice.
import { pathToFileURL } from 'node:url';
import { CLASSES, WORDS } from './nice-data.mjs';

function lin(v) {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`bad colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255)
    + 0.0722 * lin(n & 255);
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  const ratio = (hi + 0.05) / (lo + 0.05);
  return {
    ratio: Math.round(ratio * 100) / 100,
    text: ratio >= 4.5, largeText: ratio >= 3, nonText: ratio >= 3,
  };
}

// Letter height by viewing distance: 25 mm per 3 m for a shop, site or
// vehicle, 3 mm per metre for a billboard; Arabic a fifth larger.
const MM_PER_M = { shop: 25 / 3, site: 25 / 3, vehicle: 25 / 3,
  billboard: 3 };

export function letter(metres, { use = 'shop', arabic = false,
  mmPerM = MM_PER_M[use] } = {}) {
  if (!(metres > 0) || !(mmPerM > 0)) {
    throw new Error('positive numbers, and a use of '
      + Object.keys(MM_PER_M).join(', '));
  }
  const height = metres * mmPerM * (arabic ? 1.2 : 1);
  return { heightMm: Math.round(height * 10) / 10, use, arabic,
    mmPerM: Math.round(mmPerM * 100) / 100 };
}

export function glance(kmh, seconds = 3) {
  if (!(kmh >= 0) || !(seconds > 0)) throw new Error('positive numbers');
  return { metres: Math.round((kmh / 3.6) * seconds * 10) / 10 };
}

const AR = {
  'ب': 'b', 'ت': 't', 'ث': 't', 'ج': 'j', 'ح': 'h', 'خ': 'x', 'د': 'd',
  'ذ': 'd', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 's', 'ص': 's', 'ض': 'd',
  'ط': 't', 'ظ': 'd', 'غ': 'g', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l',
  'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'h', 'و': 'w',
};

// A consonant skeleton: the same for Qamar, Kamar and قمر. Arabic
// letters become capitals first so a Latin digraph rule cannot join
// two of them (ذ + ه must not read as "dh" and lose the h).
export function skeleton(name) {
  let s = name.normalize('NFKD').toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '');
  s = [...s].map((c) => (AR[c] ? AR[c].toUpperCase() : c)).join('');
  s = s.replace(/kh/g, 'X').replace(/sh/g, 'S').replace(/th/g, 'T')
    .replace(/dh/g, 'D').replace(/gh/g, 'G').replace(/ph/g, 'F')
    .replace(/ch/g, 'X').replace(/[qc]/g, 'K');
  s = s.toLowerCase().replace(/[^a-z]/g, '').replace(/[aeiouy]/g, '');
  return s.replace(/(.)\1+/g, '$1');
}

export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

export function similar(a, b) {
  const [ka, kb] = [skeleton(a), skeleton(b)];
  if (!ka || !kb) throw new Error('no letters to compare');
  const dist = distance(ka, kb);
  const ratio = 1 - dist / Math.max(ka.length, kb.length);
  const verdict = dist === 0 ? 'same sound skeleton'
    : dist <= 1 || ratio >= 0.7 ? 'near: take to the agent' : 'distinct';
  return { keyA: ka, keyB: kb, distance: dist,
    ratio: Math.round(ratio * 100) / 100, verdict };
}

export function nice(q) {
  const n = Number(q);
  if (Number.isInteger(n) && n >= 1 && n <= 45) {
    return { class: n, heading: CLASSES[n - 1], kind: n <= 34 ? 'goods'
      : 'services' };
  }
  const hit = WORDS[String(q).toLowerCase()];
  if (!hit) throw new Error(`no class suggestion for: ${q}`);
  return { word: q, classes: hit, note: 'suggestion to check, not advice' };
}

function flags(args) {
  const o = {};
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) { rest.push(args[i]); continue; }
    if (args[i] === '--arabic') { o.arabic = true; continue; }
    o[args[i].slice(2)] = args[++i];
  }
  return { o, rest };
}

export function run(argv) {
  const [cmd, ...args] = argv;
  const { o, rest } = flags(args);
  if (cmd === 'contrast') return contrast(rest[0], rest[1]);
  if (cmd === 'letter') {
    return letter(Number(rest[0]), { use: o.use, arabic: o.arabic,
      mmPerM: o['mm-per-m'] && Number(o['mm-per-m']) });
  }
  if (cmd === 'glance') return glance(Number(rest[0]), Number(o.seconds ?? 3));
  if (cmd === 'similar') return similar(rest[0], rest[1]);
  if (cmd === 'nice') return nice(rest[0]);
  throw new Error('commands: contrast, letter, glance, similar, nice');
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}

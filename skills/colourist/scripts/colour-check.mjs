#!/usr/bin/env node
// Two checks a senior colourist runs before a master leaves:
//   tags      reads ffprobe JSON and flags missing, mixed or wrong
//             colour tags (library/h3/container-tags.md)
//   contrast  WCAG contrast ratio of two colours
//             (library/h3/delivery-limits.md)
// Usage:
//   ffprobe -v error -select_streams v -show_streams -of json f.mp4 \
//     | node colour-check.mjs tags -
//   node colour-check.mjs contrast "#ffffff" "#d4af37" [--large]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const TAGS = ['color_primaries', 'color_transfer', 'color_space',
  'color_range'];
const HDR_TRC = ['smpte2084', 'arib-std-b67'];
const UNSET = new Set([undefined, '', 'unknown', 'unspecified']);

function bitDepth(pixFmt = '') {
  const m = /(\d+)(le|be)$/.exec(pixFmt);
  return m ? Number(m[1]) : 8;
}

function missing(s) {
  return TAGS.filter((t) => UNSET.has(s[t]))
    .map((t) => `missing tag: ${t}`);
}

function hdrIssues(s) {
  const out = [];
  if (!HDR_TRC.includes(s.color_transfer)) return out;
  if (s.color_primaries !== 'bt2020') {
    out.push(`HDR transfer ${s.color_transfer} with primaries `
      + `${s.color_primaries}`);
  }
  if (s.color_space !== 'bt2020nc') {
    out.push(`HDR transfer with matrix ${s.color_space}`);
  }
  if (bitDepth(s.pix_fmt) < 10) {
    out.push(`HDR tags on ${s.pix_fmt || 'unknown'} pixels (need 10-bit)`);
  }
  return out;
}

function sdrIssues(s) {
  if (HDR_TRC.includes(s.color_transfer)) return [];
  const out = [];
  if (s.color_transfer === 'bt709' && s.color_primaries === 'bt2020') {
    out.push('bt709 transfer with bt2020 primaries: mixed set');
  }
  if (s.color_primaries === 'bt709' && s.color_space === 'bt2020nc') {
    out.push('bt709 primaries with bt2020nc matrix: mixed set');
  }
  return out;
}

function rangeIssues(s) {
  const full = s.color_range === 'pc' || /^yuvj/.test(s.pix_fmt || '');
  return full ? ['full range (pc): deliver limited range unless a spec '
    + 'says otherwise'] : [];
}

export function checkTags(input) {
  const s = Array.isArray(input.streams) ? input.streams[0] : input;
  if (!s) return { ok: false, issues: ['no video stream'] };
  const issues = [...missing(s), ...hdrIssues(s), ...sdrIssues(s),
    ...rangeIssues(s)];
  return { ok: issues.length === 0, issues };
}

function lin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance([r, g, b]) {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function parseColour(text) {
  const t = String(text).trim();
  let hex = /^#?([0-9a-f]{6})$/i.exec(t);
  if (!hex && /^#?[0-9a-f]{3}$/i.test(t)) {
    const c = t.replace('#', '');
    hex = [null, [...c].map((x) => x + x).join('')];
  }
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  const p = t.split(',').map(Number);
  if (p.length === 3 && p.every((x) => x >= 0 && x <= 255)) return p;
  throw new Error(`cannot read colour: ${text}`);
}

export function contrast(a, b, large = false) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  const ratio = (hi + 0.05) / (lo + 0.05);
  const need = large ? 3 : 4.5;
  return { ratio: Math.round(ratio * 100) / 100, need, ok: ratio >= need };
}

function main(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === 'tags') {
    const src = rest[0] === '-' || !rest[0] ? 0 : rest[0];
    const r = checkTags(JSON.parse(fs.readFileSync(src, 'utf8')));
    console.log(r.ok ? 'tags ok' : r.issues.join('\n'));
    return r.ok ? 0 : 1;
  }
  if (cmd === 'contrast' && rest.length >= 2) {
    const r = contrast(parseColour(rest[0]), parseColour(rest[1]),
      rest.includes('--large'));
    console.log(`${r.ratio}:1 (needs ${r.need}:1) ${r.ok ? 'pass' : 'fail'}`);
    return r.ok ? 0 : 1;
  }
  console.error('usage: colour-check.mjs tags <file|-> | contrast <a> <b>');
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}

#!/usr/bin/env node
// Contrast matrix: node contrast.mjs <hex> <hex> [<hex> ...]
// WCAG 2.2 ratio for every pair; ratios are never rounded up.
import { fileURLToPath } from 'node:url';

export function luminance(hex) {
  const h = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`bad hex: ${hex}`);
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function grade(r) {
  if (r >= 7) return 'AAA body';
  if (r >= 4.5) return 'AA body';
  if (r >= 3) return 'large text only';
  return 'fail';
}

export function matrix(colours) {
  const out = [];
  for (let i = 0; i < colours.length; i++) {
    for (let j = i + 1; j < colours.length; j++) {
      const r = ratio(colours[i], colours[j]);
      out.push({ a: colours[i], b: colours[j],
        ratio: Math.floor(r * 100) / 100, grade: grade(r) });
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = process.argv.slice(2);
  if (c.length < 2) {
    console.error('usage: contrast.mjs hex hex [hex ...]');
    process.exit(2);
  }
  for (const m of matrix(c)) {
    console.log(`${m.a} on ${m.b}: ${m.ratio}:1 ${m.grade}`);
  }
}

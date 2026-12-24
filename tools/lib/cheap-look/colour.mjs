// Colour reading for the cheap-look checks: computed rgb() strings only.
import { contrast } from '../card-ban-text.mjs';

export function rgba(s) {
  const n = String(s).match(/[\d.]+/g)?.map(Number) ?? [];
  return n.length >= 3 ? { r: n[0], g: n[1], b: n[2], a: n[3] ?? 1 } : null;
}

export const hex = ({ r, g, b }) => `#${[r, g, b].map((v) => Math.round(v)
  .toString(16).padStart(2, '0')).join('')}`;

/** Hue 0-360, saturation and lightness 0-1. */
export function hsl({ r, g, b }) {
  const [x, y, z] = [r, g, b].map((v) => v / 255);
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === x ? ((y - z) / d + 6) % 6
    : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return { h: h * 60, s, l };
}

/** A colour strong enough to count as an accent. */
export const accent = (c) => c && c.a > 0.5 && hsl(c).s > 0.55
  && hsl(c).l > 0.25 && hsl(c).l < 0.75;

/** Purple, violet, blue and teal hues. */
export const coolHue = (h) => h >= 165 && h <= 320;

export const ratio = (a, b) => contrast(hex(rgba(a)), hex(rgba(b)));

export function hues(list, gap = 35) {
  const out = [];
  for (const c of list) {
    const { h } = hsl(c);
    if (!out.some((o) => Math.min(Math.abs(o - h), 360 - Math.abs(o - h))
      < gap)) out.push(h);
  }
  return out;
}

/** The colour stops of a computed gradient. */
export const stops = (image) => (String(image).match(/rgba?\([^)]*\)/g)
  ?? []).map(rgba).filter(Boolean);

/** Each shadow of a computed box-shadow: colour, blur and offsets. */
export function shadows(value) {
  if (!value || value === 'none') return [];
  return value.split(/,(?![^()]*\))/).map((s) => {
    const colour = rgba(s.match(/rgba?\([^)]*\)/)?.[0]);
    const [x = 0, y = 0, blur = 0] = (s.replace(/rgba?\([^)]*\)/, '')
      .match(/-?[\d.]+px/g) ?? []).map(parseFloat);
    return { colour, x, y, blur, inset: /inset/.test(s) };
  }).filter((s) => s.colour);
}

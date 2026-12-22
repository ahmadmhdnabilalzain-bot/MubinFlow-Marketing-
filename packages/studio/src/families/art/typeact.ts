// Type that acts: headline words slam in on the beat, the last word is
// the key word in the accent, and a line can strain or settle.
import { pose, shake, snap, ramp, type Mat } from './geom';
import { words, type Item } from './items';
import { textWidth } from './widths';
import { SAFE, type Face } from './types';
import type { Ctx } from './stage';

export interface Line { text: string; size: number; key: boolean }

const WIDE = SAFE.right - SAFE.left - 20;
/** How far down from the top of the safe area a headline may reach. */
export const ROOM = 440;

/** The words as two or three lines, each as large as its width lets:
 * the line holding the key word is the largest. */
export function setLines(text: string, face: Face, max = 250): Line[] {
  const w = text.split(/\s+/).filter(Boolean);
  let key = w.pop() ?? '';
  if (key.length < 5 && w.length) key = `${w.pop()} ${key}`;
  const rest = w.length > 2 && w.join(' ').length > 16 ? balanced(w)
    : w.length ? [w.join(' ')] : [];
  const fit = (t: string, cap: number) =>
    Math.min(cap, (WIDE * 100) / textWidth(t, face, 100));
  const big = fit(key, max);
  const lines = [...rest.map((t) => ({ text: t, size: Math.min(fit(t, 190),
    big * 0.8), key: false })), { text: key, size: big, key: true }];
  // the headline never runs down into the picture
  const tall = lines.reduce((n, l) => n + l.size * 1.04, 0);
  const k = Math.min(1, ROOM / tall);
  return lines.map((l) => ({ ...l, size: l.size * k }));
}

/** Two lines of as even a length as the words allow. */
function balanced(w: string[]): string[] {
  const cuts = w.slice(1).map((_v, i) => [w.slice(0, i + 1).join(' '),
    w.slice(i + 1).join(' ')]);
  return cuts.sort((a, b) => Math.max(...a.map((t) => t.length))
    - Math.max(...b.map((t) => t.length)))[0]!;
}

export interface Act { at: number; out: number; face: Face; ink: string;
  accent: string; top?: number; beat?: number;
  /** 0..1 how hard the key word strains left and right. */
  strain?: number }

/** The headline at frame `f`: each line arrives a beat after the last
 * and leaves together, upwards, fast. */
export function headline(id: string, lines: Line[], f: number,
  a: Act): Item[] {
  if (f < a.at - 2 || f >= a.out + 7) return [];
  let y = a.top ?? SAFE.top + 8;
  const leave = ramp(f, a.out, 7, [0.5, 0, 1, 0.5]);
  return lines.flatMap((l, i) => {
    y += l.size * 0.9;
    const at = a.at + i * (a.beat ?? 8);
    const k = snap(f, at, 11);
    const line = y;
    y += l.size * 0.14;
    if (f < at) return [];
    const push = l.key ? (a.strain ?? 0) * 18 * Math.sin(f / 2.3) : 0;
    const m: Mat = pose(540 + push, line - l.size * 0.3 - leave * 160,
      shake(f, at, 1, 5) * 1.6, 1.14 - 0.14 * k);
    return [words(`${id}-${i}`, 'type', l.text, { face: a.face,
      size: l.size, fill: l.key ? a.accent : a.ink,
      opacity: ramp(f, at, 4) * (1 - leave) },
    [m[0], m[1], m[2], m[3], m[4], m[5] + l.size * 0.3 * m[3]])];
  });
}

/** The product's name, the brand large and what it is under it. */
export function nameOf(c: Ctx, opacity: number, grow: number): Item[] {
  const [brand = '', rest = ''] = c.s.join.name.split(/\s+-\s+/);
  const fit = (t: string, cap: number) =>
    Math.min(cap, (WIDE * 100) / textWidth(t, c.d.display, 100));
  const row = (id: string, t: string, size: number, y: number) =>
    words(id, 'type', t, { face: c.d.display, size, fill: c.d.paper,
      opacity }, pose(540, y, 0, 0.85 + 0.15 * grow));
  return [row('one-brand', brand, fit(brand, 120), rest ? 735 : 780),
    ...(rest ? [row('one-rest', rest, fit(rest, 72), 822)] : [])];
}

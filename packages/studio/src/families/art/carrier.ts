// The thing that has to be carried by hand, and what carries it: a
// bright message, a pointer (or a ball of effort) and the tangle of
// trail it leaves behind.
import { apply, inOut, lerp, pose, rand, shake, snap, type Mat,
  type Pt } from './geom';
import { circle, roundRect, shape, words, type Item } from './items';
import { textWidth } from './widths';
import type { Carrier, Face } from './types';

/** The carried thing never climbs into the headline. */
export const CEILING = 800;

export interface Hop { at: number; to: Pt; dur: number }

/** Where the message is at local frame `g`: it flies in an arc from the
 * last stop to the next, and rests a little where it lands. */
export function along(start: Pt, hops: Hop[], g: number): Pt {
  let from = start;
  for (const h of hops) {
    if (g < h.at - h.dur) return from;
    if (g < h.at) {
      const t = inOut(g, h.at - h.dur, h.dur);
      const lift = Math.sin(t * Math.PI) * 190;
      return [lerp(from[0], h.to[0], t),
        Math.max(CEILING, lerp(from[1], h.to[1], t) - lift)];
    }
    from = h.to;
  }
  return from;
}

/** The message bubble, centred, its tail below left. */
/** A long message is broken in two, so it stays in the frame at a size
 * a phone can read. */
function linesOf(text: string, face: Face, size: number): string[] {
  const w = text.split(' ');
  if (textWidth(text, face, size) <= 660 || w.length < 3) return [text];
  const cut = w.map((_x, i) => i).slice(1).sort((a, b) =>
    widest(w, a) - widest(w, b))[0]!;
  return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
}

const widest = (w: string[], at: number): number =>
  Math.max(w.slice(0, at).join(' ').length, w.slice(at).join(' ').length);

export function bubble(id: string, text: string, who: string, face: Face,
  fill: string, ink: string, m: Mat, size = 64): Item[] {
  const rows = linesOf(text, face, size);
  const w = Math.max(...rows.map((t) => textWidth(t, face, size)),
    textWidth(who, face, 60)) + 100;
  const more = (rows.length - 1) * size * 1.1;
  const tail: Pt[] = [[-w / 2 + 60, 70], [-w / 2 + 130, 70],
    [-w / 2 + 40, 128]];
  return [shape(`${id}-tail`, 'carrier', tail, { fill }, mulY(m, more / 2)),
    shape(`${id}-box`, 'carrier', roundRect(w, 200 + more, 60), { fill }, m),
    words(`${id}-who`, 'carrier', who, { face, size: 60, fill: ink,
      opacity: 0.72 }, mulY(m, -22 - more / 2)),
    ...rows.map((t, i) => words(`${id}-text${i || ''}`, 'carrier', t,
      { face, size, fill: ink }, mulY(m, 58 - more / 2 + i * size * 1.1)))];
}

const mulY = (m: Mat, y: number): Mat => {
  const [x, yy] = apply(m, [0, y]);
  return [m[0], m[1], m[2], m[3], x, yy];
};

/** The pointer that does the carrying, or a ball that is thrown. */
export function hand(kind: Carrier, at: Pt, press: number, paper: string,
  ink: string, f: number): Item[] {
  const s = (1 - press * 0.18) * 1.2;
  if (kind === 'ball') {
    return [shape('hand', 'carrier', circle(52), { fill: paper, stroke: ink,
      sw: 8 }, pose(at[0], at[1], f * 17, s, s * (1 - 0.1 * press)))];
  }
  const arrow: Pt[] = [[0, 0], [0, 190], [48, 148], [82, 222], [128, 201],
    [94, 130], [156, 126]];
  return [shape('hand', 'carrier', arrow, { fill: paper, stroke: ink,
    sw: 9 }, pose(at[0], at[1], -6 + 5 * Math.sin(f / 5), s))];
}

/** Every place the message has been, as one tangled dashed line. */
export function trail(start: Pt, hops: Hop[], g: number, colour: string,
  alpha = 1): Item[] {
  const pts: Pt[] = [];
  for (let t = (hops[0]?.at ?? 0) - (hops[0]?.dur ?? 0); t <= g; t += 1) {
    const p = along(start, hops, t);
    const k = pts.length;
    pts.push([p[0] + (rand(k) - 0.5) * 26,
      Math.max(CEILING - 20, p[1] + (rand(k + 91) - 0.5) * 26)]);
  }
  if (pts.length < 2 || alpha <= 0) return [];
  return [shape('trail', 'decor', pts, { stroke: colour, sw: 9, dash: '24 20',
    opacity: 0.8 * alpha }, undefined, false)];
}

/** Drops thrown off the carrier as it tires, more as hops quicken. */
export function sweat(at: Pt, g: number, since: number, n: number,
  paper: string): Item[] {
  if (g < since) return [];
  return Array.from({ length: n }, (_v, i) => {
    const t = ((g - since + i * 5) % 16) / 16;
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.55;
    return shape(`drop${i}`, 'fx', circle(13 * (1 - t) + 3, 10),
      { fill: paper, opacity: 1 - t }, pose(at[0] + Math.cos(a)
        * (70 + 130 * t), at[1] + 30 + Math.sin(a) * (60 + 120 * t)));
  });
}

export const pressAt = (hops: Hop[], g: number): number =>
  Math.max(0, ...hops.map((h) => (g >= h.at ? snap(g, h.at, 4)
    - snap(g, h.at + 4, 8) : 0)));
export const jolt = shake;

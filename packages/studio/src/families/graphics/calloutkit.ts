// The marks of a callout, as lists of strokes, drawn one after the
// other. Roughness bends the marks by a seeded amount: the same
// props always give the same hand.
import { seeded } from '../../core';
import {
  ellipse, line, mapCmds, roundBox, type Box, type Cmd, type Pt,
} from './pathkit';

export type Kind = 'circle' | 'underline' | 'box' | 'bracket' | 'highlight'
  | 'crossed-off';

/** The target grown by the padding on every side. */
export const grown = (t: Box, pad: number): Box =>
  ({ x: t.x - pad, y: t.y - pad, w: t.w + 2 * pad, h: t.h + 2 * pad });

function circle(b: Box): Cmd[][] {
  const lap = ellipse({ x: b.x + 5, y: b.y - 4, w: b.w - 6, h: b.h + 3 })
    .map((m, i) => (i === 0 ? { ...m, c: 'L' as const } : m));
  return [[...ellipse(b), ...lap]];
}

function bracket(b: Box, rtl: boolean): Cmd[][] {
  const x = rtl ? b.x + b.w : b.x;
  const k = rtl ? -1 : 1;
  const n = Math.min(26, b.w / 3);
  return [[{ c: 'M', v: [x + k * n, b.y] }, { c: 'L', v: [x, b.y] },
    { c: 'L', v: [x, b.y + b.h] }, { c: 'L', v: [x + k * n, b.y + b.h] }]];
}

/** The strokes of a kind around the (already padded) box. */
export function strokesOf(kind: Kind, b: Box, rtl: boolean): Cmd[][] {
  const bottom = b.y + b.h;
  switch (kind) {
    case 'circle': return circle(b);
    case 'box': return [roundBox(b, 8)];
    case 'bracket': return bracket(b, rtl);
    case 'underline':
      return [[{ c: 'M', v: rtl ? [b.x + b.w, bottom] : [b.x, bottom] },
        { c: 'Q', v: [b.x + b.w / 2, bottom + 10,
          rtl ? b.x : b.x + b.w, bottom - 2] }]];
    case 'highlight': {
      const y = b.y + b.h / 2;
      const [a, z]: [Pt, Pt] = rtl ? [[b.x + b.w, y], [b.x, y]]
        : [[b.x, y], [b.x + b.w, y]];
      return [line(a, z)];
    }
    default:
      return [line([b.x, b.y], [b.x + b.w, bottom]),
        line([b.x + b.w, b.y], [b.x, bottom])];
  }
}

/** Hand-drawn bend: each point moves up to `amount` px, seeded. */
export function shaken(
  strokes: Cmd[][], amount: number, seed: number,
): Cmd[][] {
  if (amount <= 0) return strokes;
  const rnd = seeded(seed);
  return strokes.map((s) => mapCmds(s, ([x, y]) =>
    [x + (rnd() - 0.5) * 2 * amount, y + (rnd() - 0.5) * 2 * amount]));
}

/** Share of the draw clock each stroke gets: [from, to] per stroke. */
export function windows(n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => [i / n, (i + 1) / n]);
}

/** Leader: up or down from the mark to the label, with an elbow. */
export function leader(
  from: Pt, to: Pt,
): Cmd[] {
  const mid = (from[1] + to[1]) / 2;
  return [{ c: 'M', v: [from[0], from[1]] }, { c: 'L', v: [from[0], mid] },
    { c: 'L', v: [to[0], mid] }, { c: 'L', v: [to[0], to[1]] }];
}

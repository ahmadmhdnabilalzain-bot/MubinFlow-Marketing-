// Slices: the new picture comes in through bars that open in turns,
// one from each side, like blinds being drawn from both ends. The
// edges are hard clips, so every frame is plainly one picture or the
// other and the old clip underneath is never touched.
import type { StyleValue } from '../../node';
import { defineJoin } from '../../join';
import { ease, clamp } from '../../easing';
import { p } from '../../props';
import { fx, inside, RAISE, READINGS, type Reading } from '../joins/kit';

interface Props {
  bars: number;
  axis: 'rows' | 'columns';
  stagger: number;
  reading: Reading;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'linear';
}

export interface Rect { x: number; y: number; w: number; h: number }

/** The CSS clip for a set of rectangles: a single path, so any number
 * of separate rectangles are one clip. */
export function clipOf(rects: readonly Rect[]): Record<string, StyleValue> {
  const d = rects.map((r) => `M${fx(r.x)} ${fx(r.y)}h${fx(r.w)}`
    + `v${fx(r.h)}h${fx(-r.w)}z`).join('');
  return { clipPath: `path('${d}')` };
}

/** How open bar i is at k, 0 to 1: bars start in turn across the
 * window, from the start of the reading line (the left in English,
 * the right in Arabic) for rows, from the top for columns. */
export function openness(
  i: number, n: number, k: number, stagger: number,
): number {
  const start = (i / Math.max(1, n - 1)) * stagger;
  return clamp((k - start) / (1 - stagger), 0, 1);
}

/** The rectangles the new picture shows through at k. A bar is
 * grown from its near edge when it is even and from the far edge
 * when odd; each bar is a frame pixel longer than its share so no
 * seam shows between neighbours. */
export function barRects(
  pr: Props, k: number, w: number, h: number,
): Rect[] {
  const rows = pr.axis === 'rows';
  const span = rows ? h : w;
  const long = rows ? w : h;
  const size = span / pr.bars;
  const out: Rect[] = [];
  for (let i = 0; i < pr.bars; i++) {
    const order = rows ? i : (pr.reading === 'rtl' ? pr.bars - 1 - i : i);
    const o = openness(order, pr.bars, k, pr.stagger);
    if (o <= 0) continue;
    const len = o * long;
    const far = (i % 2 === 1) !== (pr.reading === 'rtl' && rows);
    const at = far ? long - len : 0;
    const a = i * size;
    out.push(rows ? { x: at, y: a, w: len, h: size + 1 }
      : { x: a, y: at, w: size + 1, h: len });
  }
  return out;
}

export const area = (rs: readonly Rect[]): number =>
  rs.reduce((s, r) => s + r.w * r.h, 0);

export const slices = defineJoin<Props>({
  meta: {
    id: 'slices',
    family: 'joins-fx',
    purpose: 'The next picture is drawn in through bars that open in '
      + 'turn, one from each side, like blinds: a quick, graphic '
      + 'change that suits a list, a menu, a set of units or a run of '
      + 'products. Hard edges, no blur.',
    notFor: 'A soft or luxury feel (use dissolve or liquid), or text '
      + 'over the bars; hold text off screen through the window.',
    example: { at: 90, frames: 14, props: { bars: 8, axis: 'rows',
      stagger: 0.4, reading: 'ltr', ease: 'standard' } },
  },
  props: [
    p.int('bars', 'Number of bars, 3 to 24.',
      { min: 3, max: 24, def: 8 }),
    p.oneOf('axis', 'rows (bars run across) or columns (bars run '
      + 'down).', ['rows', 'columns'], 'rows'),
    p.num('stagger', 'How much later each bar starts than the one '
      + 'before, as a share of the window; 0 opens all together.',
      { min: 0, max: 0.7, def: 0.4 }),
    p.oneOf('reading', 'Reading direction: an Arabic piece starts the '
      + 'bars from the right.', READINGS, 'ltr'),
    p.oneOf('ease', 'Curve of the opening.', ['standard', 'decelerate',
      'sineInOut', 'linear'], 'standard'),
  ],
  check(pr, env) {
    return env.frames < 8 || env.frames > 24
      ? ['frames must be 8 to 24 for slices'] : [];
  },
  apply(pr, t, env) {
    const k = ease(pr.ease, t);
    const rects = barRects(pr, k, env.canvas.width, env.canvas.height);
    if (t >= 1) return { out: {}, in: {} };
    if (rects.length === 0) return { out: {}, in: { style: { opacity: 0 } } };
    return { out: {}, in: { style: { ...clipOf(rects),
      ...(inside(t) ? { zIndex: RAISE } : {}) } } };
  },
});

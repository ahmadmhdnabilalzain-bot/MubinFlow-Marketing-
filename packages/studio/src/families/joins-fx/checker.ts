// Checker: the new picture grows in as a grid of squares, each opening
// from its own centre. The squares open in a wave across the frame, or
// as a true checkerboard (one colour of squares, then the other).
import { defineJoin } from '../../join';
import { ease, clamp } from '../../easing';
import { p } from '../../props';
import { inside, RAISE, READINGS, type Reading } from '../joins/kit';
import { clipOf, type Rect } from './slices';

interface Props {
  columns: number;
  order: 'wave' | 'alternate';
  stagger: number;
  reading: Reading;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'linear';
}

/** Rows that make the cells close to square on the canvas. */
export const rowsFor = (cols: number, w: number, h: number): number =>
  Math.max(1, Math.round((cols * h) / w));

/** When cell (i, j) starts, 0 to the stagger. A wave starts cells by
 * their distance from the start corner of the reading line; an
 * alternate board starts one colour at 0 and the other at the
 * stagger. */
export function startOf(
  pr: Props, i: number, j: number, cols: number, rows: number,
): number {
  if (pr.order === 'alternate') return (i + j) % 2 === 0 ? 0 : pr.stagger;
  const ci = pr.reading === 'rtl' ? cols - 1 - i : i;
  const d = (ci / Math.max(1, cols - 1) + j / Math.max(1, rows - 1)) / 2;
  return d * pr.stagger;
}

/** The squares the new picture shows through at k: each is centred
 * on its cell and a pixel larger than full, so no seam shows. */
export function cellRects(
  pr: Props, k: number, w: number, h: number,
): Rect[] {
  const cols = pr.columns;
  const rows = rowsFor(cols, w, h);
  const cw = w / cols;
  const ch = h / rows;
  const out: Rect[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const o = clamp((k - startOf(pr, i, j, cols, rows))
        / (1 - pr.stagger), 0, 1);
      if (o <= 0) continue;
      const rw = o * (cw + 1);
      const rh = o * (ch + 1);
      out.push({ x: i * cw + (cw - rw) / 2, y: j * ch + (ch - rh) / 2,
        w: rw, h: rh });
    }
  }
  return out;
}

export const checker = defineJoin<Props>({
  meta: {
    id: 'checker',
    family: 'joins-fx',
    purpose: 'The next picture grows in as a grid of squares, each '
      + 'opening from its own centre: in a wave across the frame, or '
      + 'as a checkerboard that fills one colour of squares and then '
      + 'the other. A crisp, playful change for retail, tech and '
      + 'product moments.',
    notFor: 'A calm or luxury brand (use dissolve), a picture with '
      + 'fine grid lines of its own, or text over the squares.',
    example: { at: 90, frames: 16, props: { columns: 8, order: 'wave',
      stagger: 0.5, reading: 'ltr', ease: 'standard' } },
  },
  props: [
    p.int('columns', 'Squares across, 3 to 16; rows follow so the '
      + 'cells stay close to square.', { min: 3, max: 16, def: 8 }),
    p.oneOf('order', 'wave (squares open across the frame) or '
      + 'alternate (a checkerboard: one colour, then the other).',
    ['wave', 'alternate'], 'wave'),
    p.num('stagger', 'Share of the window over which the squares '
      + 'start, 0.1 to 0.8; the rest of the window is each square '
      + 'opening.', { min: 0.1, max: 0.8, def: 0.5 }),
    p.oneOf('reading', 'Reading direction: an Arabic piece starts '
      + 'the wave from the right.', READINGS, 'ltr'),
    p.oneOf('ease', 'Curve of the opening.', ['standard', 'decelerate',
      'sineInOut', 'linear'], 'standard'),
  ],
  check(pr, env) {
    return env.frames < 9 || env.frames > 30
      ? ['frames must be 9 to 30 for a checker'] : [];
  },
  apply(pr, t, env) {
    if (t >= 1) return { out: {}, in: {} };
    const k = ease(pr.ease, t);
    const rects = cellRects(pr, k, env.canvas.width, env.canvas.height);
    if (rects.length === 0) return { out: {}, in: { style: { opacity: 0 } } };
    return { out: {}, in: { style: { ...clipOf(rects),
      ...(inside(t) ? { zIndex: RAISE } : {}) } } };
  },
});

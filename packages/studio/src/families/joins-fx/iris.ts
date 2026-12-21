// Iris: the new picture shows through a many-sided aperture that
// opens (or the old picture closes into one), like the blades of a
// camera lens. The aperture can turn as it moves and sits on a point
// the writer picks, such as the product or the door.
import { defineJoin } from '../../join';
import { ease } from '../../easing';
import { p } from '../../props';
import type { Canvas, StyleValue } from '../../node';
import { fx, inside, RAISE } from '../joins/kit';

interface Props {
  blades: number;
  mode: 'open' | 'close';
  x: number;
  y: number;
  turn: number;
  rotate: number;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'linear';
}

/** Circumradius of a regular polygon of n sides whose flat sides
 * still cover the farthest corner of the frame from (x, y). */
export function fullRadius(
  n: number, x: number, y: number, c: Canvas,
): number {
  const far = Math.hypot(Math.max(x, c.width - x),
    Math.max(y, c.height - y));
  return far / Math.cos(Math.PI / n) + 2;
}

/** Path of the aperture: n points on a circle of radius r at angle
 * a (degrees), around (x, y). */
export function aperture(
  n: number, x: number, y: number, r: number, a: number,
): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const th = ((a - 90) * Math.PI) / 180 + (i * 2 * Math.PI) / n;
    pts.push(`${fx(x + r * Math.cos(th))} ${fx(y + r * Math.sin(th))}`);
  }
  return `M${pts.join('L')}z`;
}

/** The clip: the aperture itself when opening; the frame with the
 * aperture cut out of it when closing. */
export function irisClip(
  pr: Props, k: number, c: Canvas,
): Record<string, StyleValue> {
  const px = pr.x * c.width;
  const py = pr.y * c.height;
  const full = fullRadius(pr.blades, px, py, c);
  const open = pr.mode === 'open';
  const r = full * (open ? k : 1 - k);
  const a = pr.rotate + pr.turn * k;
  const hole = aperture(pr.blades, px, py, r, a);
  if (open) return { clipPath: `path('${hole}')` };
  const frame = `M0 0H${c.width}V${c.height}H0z`;
  return { clipPath: `path(evenodd, '${frame}${hole}')` };
}

export const iris = defineJoin<Props>({
  meta: {
    id: 'iris',
    family: 'joins-fx',
    purpose: 'A camera-lens aperture: the next picture opens through '
      + 'a many-bladed shape on a point you choose (the product, the '
      + 'door, the logo), or the old picture closes into it. It may '
      + 'turn as it goes. A classic, clean change of scene.',
    notFor: 'A change with no subject to centre on (the aperture then '
      + 'has no reason), text over the edge, or more than one hero '
      + 'join in a piece.',
    example: { at: 90, frames: 16, props: { blades: 6, mode: 'open',
      x: 0.5, y: 0.45, turn: 60, rotate: 0, ease: 'standard' } },
  },
  props: [
    p.int('blades', 'Sides of the aperture, 3 to 12; 6 reads as a lens.',
      { min: 3, max: 12, def: 6 }),
    p.oneOf('mode', 'open: the new picture opens from the point; '
      + 'close: the old picture closes into it.', ['open', 'close'],
    'open'),
    p.num('x', 'Centre across the frame, 0 left to 1 right.',
      { min: 0, max: 1, def: 0.5 }),
    p.num('y', 'Centre down the frame, 0 top to 1 bottom.',
      { min: 0, max: 1, def: 0.5 }),
    p.num('turn', 'Degrees the aperture turns across the window.',
      { min: -180, max: 180, def: 60 }),
    p.num('rotate', 'Starting angle of the aperture in degrees.',
      { min: -180, max: 180, def: 0 }),
    p.oneOf('ease', 'Curve of the opening.', ['standard', 'decelerate',
      'sineInOut', 'linear'], 'standard'),
  ],
  check(pr, env) {
    return env.frames < 9 || env.frames > 30
      ? ['frames must be 9 to 30 for an iris'] : [];
  },
  apply(pr, t, env) {
    const k = ease(pr.ease, t);
    if (t >= 1) return { out: {}, in: {} };
    if (t <= 0) return { out: {}, in: { style: { opacity: 0 } } };
    return { out: {}, in: { style: { ...irisClip(pr, k, env.canvas),
      ...(inside(t) ? { zIndex: RAISE } : {}) } } };
  },
});

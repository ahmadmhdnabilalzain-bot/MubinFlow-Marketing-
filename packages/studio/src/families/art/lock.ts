// The lock: how separate shapes become one form. Each member's outline
// morphs into its piece of the whole (a quadrant, or a ring), so the
// same parts that stood apart are seen to make the one thing.
import { POINTS, morph, pose, ramp, ring, type Mat, type Pt }
  from './geom';
import { circle, shape, type Item } from './items';
import type { Lock, Member } from './types';

/** The point where a ray from `c` at angle `a` leaves polygon `poly`. */
function ray(poly: Pt[], c: Pt, a: number): Pt {
  const d: Pt = [Math.cos(a), Math.sin(a)];
  let best = 0;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length] as Pt;
    const e: Pt = [q[0] - p[0], q[1] - p[1]];
    const den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) < 1e-9) return;
    const t = ((p[0] - c[0]) * e[1] - (p[1] - c[1]) * e[0]) / den;
    const u = ((p[0] - c[0]) * d[1] - (p[1] - c[1]) * d[0]) / den;
    if (t > best && u >= -1e-6 && u <= 1 + 1e-6) best = t;
  });
  return [c[0] + d[0] * best, c[1] + d[1] * best];
}

/** A square of side `h` in quarter `i` (TL, TR, BL, BR) about (0,0),
 * its outer corner rounded wide, as points about its own centre. */
export function quarter(i: number, h: number): Pt[] {
  const sx = i % 2 ? 1 : -1;
  const sy = i > 1 ? 1 : -1;
  const r = h * 0.72;
  const arc: Pt[] = Array.from({ length: 12 }, (_v, k) => {
    const t = (k / 11) * (Math.PI / 2);
    return [h / 2 - r + Math.cos(t) * r, h / 2 - r + Math.sin(t) * r];
  });
  const poly: Pt[] = [[-h / 2, -h / 2], [h / 2, -h / 2], ...arc,
    [-h / 2, h / 2]];
  const flipped = poly.map((p) => [p[0] * sx, p[1] * sy] as Pt);
  return Array.from({ length: POINTS }, (_v, k) =>
    ray(flipped, [0, 0], (k / POINTS) * 2 * Math.PI));
}

export interface Piece { outline: Pt[]; x: number; y: number }

/** Where member `i` ends up, and its outline there. `t` 0 is itself. */
export function piece(lock: Lock, m: Member, i: number, n: number,
  r: number, centre: Pt, half: number, t: number): Piece {
  const own = ring(m.shape, r);
  if (lock === 'rings') {
    const k = half * (1 - (i / n) * 0.78);
    return { outline: morph(own, ring('disc', k), t), x: centre[0],
      y: centre[1] };
  }
  const gap = 5;
  const sx = i % 2 ? 1 : -1;
  const sy = i > 1 ? 1 : -1;
  return { outline: morph(own, quarter(i, half - gap), t),
    x: centre[0] + sx * half / 2, y: centre[1] + sy * half / 2 };
}

/** The hit: two rings thrown out and a flash of paper. */
export function impact(f: number, at: number, centre: Pt, half: number,
  paper: string): Item[] {
  if (f < at || f > at + 24) return [];
  const m: Mat = pose(centre[0], centre[1]);
  const wave = (k: number): Item => {
    const t = ramp(f, at + k * 4, 18, [0.1, 0.8, 0.3, 1]);
    return shape(`wave${k}`, 'fx', circle(half * (1 + t * 2.1), 72),
      { stroke: paper, sw: 22 * (1 - t) + 1, opacity: 1 - t }, m);
  };
  const flash = f <= at + 3 ? [shape('flash', 'fx', [[-2000, -3000],
    [3000, -3000], [3000, 4000], [-2000, 4000]], { fill: paper,
    opacity: 0.55 * (1 - (f - at) / 4) })] : [];
  return [wave(0), wave(1), ...flash];
}

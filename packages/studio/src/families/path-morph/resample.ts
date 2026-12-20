// Contours for the path-morph family: a path flattened to a closed
// polyline, resampled to a set number of points at equal steps along
// its length, and turned so the second contour starts where it costs
// the least to reach from the first. Pure: the same numbers always.
import { flatten, parsePath, type Pt } from '../graphics/pathkit';

/** A closed contour: points in order, the first not repeated at the end. */
export type Contour = Pt[];

const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The path text as one closed contour (curves sampled). */
export function contourOf(d: string): Contour {
  const pts = flatten(parsePath(d));
  const last = pts[pts.length - 1] as Pt;
  const first = pts[0] as Pt;
  const open = pts.length > 1 && dist(first, last) < 1e-9;
  return open ? pts.slice(0, -1) : pts.slice();
}

/** Length of the closed loop through the points. */
export function loopLength(pts: readonly Pt[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    sum += dist(pts[i] as Pt, pts[(i + 1) % pts.length] as Pt);
  }
  return sum;
}

/** `n` points at equal steps along the closed loop, starting at the
 * first point. Paths of any point count give the same `n`. */
export function resample(pts: readonly Pt[], n: number): Contour {
  if (pts.length < 2) throw new Error('path: a contour needs two points');
  if (!Number.isInteger(n) || n < 3) {
    throw new Error('points: ask for a whole number of 3 or more');
  }
  const total = loopLength(pts);
  const step = total / n;
  const out: Contour = [];
  let seg = 0;
  let before = 0;
  for (let k = 0; k < n; k++) {
    const want = k * step;
    for (;;) {
      const a = pts[seg % pts.length] as Pt;
      const b = pts[(seg + 1) % pts.length] as Pt;
      const len = dist(a, b);
      if (want <= before + len || seg >= pts.length * 2) {
        const u = len > 0 ? Math.min(1, Math.max(0, (want - before) / len)) : 0;
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
        break;
      }
      before += len;
      seg++;
    }
  }
  return out;
}

/** Twice the signed area: the sign tells the winding. */
export function winding(pts: readonly Pt[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i] as Pt;
    const b = pts[(i + 1) % pts.length] as Pt;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
}

function cost(a: readonly Pt[], b: readonly Pt[], shift: number): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const q = b[(i + shift) % b.length] as Pt;
    const p = a[i] as Pt;
    sum += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  }
  return sum;
}

/** `b` turned (and reversed when it winds the other way) so that its
 * point i is the nearest-by-total partner of `a`'s point i. */
export function matchStart(a: readonly Pt[], b: readonly Pt[]): Contour {
  if (a.length !== b.length) {
    throw new Error('points: both contours must have the same count');
  }
  const same = winding(a) * winding(b) >= 0;
  const base = same ? b.slice() : b.slice().reverse();
  let best = 0;
  let low = Infinity;
  for (let s = 0; s < base.length; s++) {
    const c = cost(a, base, s);
    if (c < low - 1e-9) { low = c; best = s; }
  }
  return base.map((_, i) => base[(i + best) % base.length] as Pt);
}

// An outline that crackles: any closed shape, resampled evenly and
// pushed sideways by a smooth, seeded ripple.
import { rng } from "../../scenes/math";
import type { Pt } from "./bolt";

// Even samples along a closed polygon, about `step` apart.
export function resample(poly: readonly Pt[], step: number): Pt[] {
  const n = poly.length;
  if (n < 2) return [];   // nothing to trace
  const lens = poly.map((p, i) => {
    const q = poly[(i + 1) % n]!;
    return Math.hypot(q.x - p.x, q.y - p.y);
  });
  const total = lens.reduce((s, v) => s + v, 0);
  const count = Math.max(8, Math.round(total / step));
  const out: Pt[] = [];
  let edge = 0, edgeStart = 0;
  for (let k = 0; k < count; k++) {
    const s = (k / count) * total;
    while (edge < n - 1 && s >= edgeStart + lens[edge]!) {
      edgeStart += lens[edge]!; edge++;
    }
    const p = poly[edge]!, q = poly[(edge + 1) % n]!;
    const f = lens[edge]! ? (s - edgeStart) / lens[edge]! : 0;
    out.push({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
  }
  return out;
}

// Three whole-number waves round the loop, so the seam never shows.
// Result is within -1..1. `travel` makes the waves run round the shape.
function ripple(u: number, t: number, ph: number[], travel: boolean) {
  const run = travel ? 1 : 0;
  const k = [5, 11, 23], v = [0.35, -0.5, 0.8], w = [0.5, 0.3, 0.2];
  let s = 0;
  for (let i = 0; i < 3; i++) {
    const pos = u * k[i]! - run * t * v[i]!;
    const flick = travel ? 0 : t * 3 * v[i]!;
    s += w[i]! * Math.sin(2 * Math.PI * pos + ph[i]! + flick);
  }
  return s;
}

export function outlinePoints(poly: readonly Pt[], seed: number, t: number,
  amp: number, step = 6, travel = false): Pt[] {
  const r = rng(seed), ph = [r() * 6.28, r() * 6.28, r() * 6.28];
  const pts = resample(poly, step), n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n]!, b = pts[(i + 1) % n]!;
    const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
    const d = amp * ripple(i / n, t, ph, travel);
    return { x: p.x - (ty / len) * d, y: p.y + (tx / len) * d };
  });
}

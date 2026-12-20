// Shatter: the picture breaks into jittered cells (shards) that fly
// out from a centre, turn a little and dim; where no shard lands the
// layer is clear, so what is below shows through the cracks. The
// shader is the inverse: for each output point it asks which shard,
// moved back, holds it. Cells hash from integer ids, so the same
// numbers give the same break on the CPU and the GPU.
import type { V2 } from "./maths";

export interface Shatter { centre: V2; cells: number; amount: number;
  spin: number; shade: number }

const fract = (x: number) => x - Math.floor(x);
/** Two values in 0 to 1 from a cell id (the same as the shader's). */
export function hash2(ix: number, iy: number): V2 {
  let px = fract(ix * 0.1031), py = fract(iy * 0.103);
  const d = px * (py + 33.33) + py * (px + 33.33);
  px += d; py += d;
  return [fract((px + py) * py), fract((px + px) * px)];
}
/** The seed point (in cell units) of a cell. */
export const seedOf = (ix: number, iy: number): V2 => {
  const h = hash2(ix, iy);
  return [ix + 0.5 + (h[0] - 0.5) * 0.8, iy + 0.5 + (h[1] - 0.5) * 0.8];
};

/** The cell whose seed is nearest to q. */
function nearest(q: V2): [number, number] {
  let best: [number, number] = [0, 0], bd = Infinity;
  const cx = Math.floor(q[0]), cy = Math.floor(q[1]);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const s = seedOf(cx + i, cy + j);
    const d = (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2;
    if (d < bd) { bd = d; best = [cx + i, cy + j]; }
  }
  return best;
}

export interface Hit { uv: V2; dim: number }
/** The source point and brightness at an output point, or null for a
 * crack (nothing lands there). */
export function shatterMap(u: number, v: number, a: number,
  p: Shatter): Hit | null {
  const pt: V2 = [u * a * p.cells, v * p.cells];
  const cc: V2 = [p.centre[0] * a * p.cells, p.centre[1] * p.cells];
  const cx = Math.floor(pt[0]), cy = Math.floor(pt[1]);
  let best: Hit | null = null, bz = -1;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const id: V2 = [cx + i, cy + j], s = seedOf(id[0], id[1]);
    const h = hash2(id[0] + 17, id[1] + 17);
    const dx = s[0] - cc[0], dy = s[1] - cc[1], n = Math.hypot(dx, dy) || 1;
    const k = p.amount * (0.35 + 0.65 * h[0]) * 0.9;
    const ang = (h[1] - 0.5) * 2 * p.spin * p.amount;
    const rx = pt[0] - s[0] - dx / n * k, ry = pt[1] - s[1] - dy / n * k;
    const q: V2 = [s[0] + rx * Math.cos(ang) - ry * Math.sin(ang),
      s[1] + rx * Math.sin(ang) + ry * Math.cos(ang)];
    const own = nearest(q);
    if (own[0] !== id[0] || own[1] !== id[1] || h[0] <= bz) continue;
    const uv: V2 = [q[0] / p.cells / a, q[1] / p.cells];
    if (uv[0] < 0 || uv[0] > 1 || uv[1] < 0 || uv[1] > 1) continue;
    bz = h[0];
    best = { uv, dim: 1 - p.shade * p.amount * h[1] };
  }
  return best;
}

// The sheet: verlet points joined by stretch, shear and bend links.
// Gravity pulls it down, wind pushes it along x and z, pinned points
// stay where they were put, and the pointer folds it forward.
import type {
  Cloth, ClothOptions, PinSpec, PointerInput,
} from "./types";

const keep = (c: Cloth, i: number, j: number): boolean =>
  c.pinned[i] === 1 && c.pinned[j] === 1;

function isPinned(spec: PinSpec, i: number, j: number, cols: number,
  rows: number): boolean {
  if (spec === "none") return false;
  if (spec === "top") return j === 0;
  if (spec === "sides") return i === 0 || i === cols - 1;
  if (spec === "corners") return (i === 0 || i === cols - 1)
    && (j === 0 || j === rows - 1);
  return spec.points.some(([a, b]) => a === i && b === j);
}

/** Draws the held points in toward the middle, so the sheet has
 * slack between them and sags instead of hanging taut. */
function slacken(pos: Float32Array, pinned: Uint8Array, width: number,
  slack: number): void {
  if (slack <= 0) return;
  for (let k = 0; k < pinned.length; k++)
    if (pinned[k]) pos[k * 3] = width / 2 + (pos[k * 3]! - width / 2)
      * (1 - slack);
}

export function createCloth(o: ClothOptions): Cloth {
  if (o.cols < 2 || o.rows < 2) throw new Error("cloth needs 2 by 2 points");
  const n = o.cols * o.rows, pos = new Float32Array(n * 3);
  const pinned = new Uint8Array(n);
  for (let j = 0; j < o.rows; j++)
    for (let i = 0; i < o.cols; i++) {
      const k = j * o.cols + i;
      pos[k * 3] = (i / (o.cols - 1)) * o.width;
      pos[k * 3 + 1] = (j / (o.rows - 1)) * o.height;
      pinned[k] = isPinned(o.pins ?? "top", i, j, o.cols, o.rows) ? 1 : 0;
    }
  slacken(pos, pinned, o.width, o.slack ?? 0);
  const w = o.wind ?? { x: 0, z: 0 };
  return { cols: o.cols, rows: o.rows, width: o.width, height: o.height,
    pos, prev: new Float32Array(pos), home: new Float32Array(pos), pinned,
    gravity: o.gravity ?? 900, wind: { x: w.x, z: w.z,
      gust: w.gust ?? 0, pace: w.pace ?? 1.3 },
    damping: o.damping ?? 0.985, iterations: o.iterations ?? 8, time: 0 };
}

function link(c: Cloth, a: number, b: number, rest: number,
  k: number): void {
  const p = c.pos, ia = a * 3, ib = b * 3;
  const dx = p[ib]! - p[ia]!, dy = p[ib + 1]! - p[ia + 1]!;
  const dz = p[ib + 2]! - p[ia + 2]!;
  const d = Math.hypot(dx, dy, dz) || 1e-6;
  const e = ((d - rest) / d) * k;
  const fa = c.pinned[a] ? 0 : c.pinned[b] ? 1 : 0.5;
  const fb = c.pinned[b] ? 0 : c.pinned[a] ? 1 : 0.5;
  if (keep(c, a, b)) return;
  p[ia] = p[ia]! + dx * e * fa; p[ia + 1] = p[ia + 1]! + dy * e * fa;
  p[ia + 2] = p[ia + 2]! + dz * e * fa;
  p[ib] = p[ib]! - dx * e * fb; p[ib + 1] = p[ib + 1]! - dy * e * fb;
  p[ib + 2] = p[ib + 2]! - dz * e * fb;
}

function relax(c: Cloth): void {
  const gx = c.width / (c.cols - 1), gy = c.height / (c.rows - 1);
  const diag = Math.hypot(gx, gy);
  for (let j = 0; j < c.rows; j++)
    for (let i = 0; i < c.cols; i++) {
      const k = j * c.cols + i;
      if (i < c.cols - 1) link(c, k, k + 1, gx, 1);
      if (j < c.rows - 1) link(c, k, k + c.cols, gy, 1);
      if (i < c.cols - 1 && j < c.rows - 1) {
        link(c, k, k + c.cols + 1, diag, 0.5);
        link(c, k + 1, k + c.cols, diag, 0.5);
      }
      if (i < c.cols - 2) link(c, k, k + 2, gx * 2, 0.25);
      if (j < c.rows - 2) link(c, k, k + 2 * c.cols, gy * 2, 0.25);
    }
}

/** Wind at a point: steady plus a gust that rolls across the sheet. */
export function windAt(c: Cloth, u: number, v: number): [number, number] {
  const g = c.wind.gust * (0.5 + 0.5 * Math.sin(c.time * c.wind.pace
    * 2 + u * 3.1 + v * 1.7));
  return [c.wind.x * (1 + g), c.wind.z * (1 + g)];
}

function fold(c: Cloth, q: number, p: PointerInput, dt: number): void {
  const i = q * 3, dx = c.pos[i]! - p.x, dy = c.pos[i + 1]! - p.y;
  const d = Math.hypot(dx, dy);
  if (d >= p.radius || c.pinned[q]) return;
  const w = (1 - d / p.radius) ** 2;
  c.pos[i] = c.pos[i]! + p.vx * dt * w * 0.5;
  c.pos[i + 1] = c.pos[i + 1]! + p.vy * dt * w * 0.5;
  c.pos[i + 2] = c.pos[i + 2]! + p.push * w * dt * 12;
}

/** One step of `dt` seconds (held to 1/30 so a slow frame stays calm). */
export function stepCloth(c: Cloth, dt: number,
  pointer?: PointerInput): void {
  const s = Math.min(dt, 1 / 30), k = Math.pow(c.damping, s * 60);
  c.time += s;
  for (let q = 0; q < c.cols * c.rows; q++) {
    if (c.pinned[q]) continue;
    const i = q * 3, u = (q % c.cols) / (c.cols - 1);
    const v = Math.floor(q / c.cols) / (c.rows - 1);
    const [wx, wz] = windAt(c, u, v);
    for (let a = 0; a < 3; a++) {
      const now = c.pos[i + a]!, vel = (now - c.prev[i + a]!) * k;
      const acc = a === 0 ? wx : a === 1 ? c.gravity : wz;
      c.prev[i + a] = now;
      c.pos[i + a] = now + vel + acc * s * s;
    }
    if (pointer) fold(c, q, pointer, s);
  }
  for (let it = 0; it < c.iterations; it++) relax(c);
}

/** Puts every point back where it started, at rest. */
export function resetCloth(c: Cloth): void {
  c.pos.set(c.home); c.prev.set(c.home); c.time = 0;
}

/** Lowest point of the sheet (largest y), for tests and framing. */
export function lowest(c: Cloth): number {
  let m = -Infinity;
  for (let q = 0; q < c.cols * c.rows; q++) m = Math.max(m, c.pos[q * 3 + 1]!);
  return m;
}

/** Runs `seconds` of steady steps at `fps` so a sheet settles. */
export function settle(c: Cloth, seconds: number, fps = 60,
  pointer?: PointerInput): void {
  for (let n = 0; n < seconds * fps; n++) stepCloth(c, 1 / fps, pointer);
}

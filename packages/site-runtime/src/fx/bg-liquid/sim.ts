// Shared liquid maths with no DOM: the pointer force, a blob that is
// pulled home and pushed by the pointer, and the loop clock. Every
// force is clamped, so a fast pointer or a long frame cannot fling a
// blob (or a spike) out of the picture.
import { clamp, rng } from "../../scenes/math";

export const LOOP_SECONDS = 12;
export const MAX_FORCE = 2.4;
export const MAX_SPEED = 1.6;
export const MAX_DT = 1 / 20;

export interface Pointer { x: number; y: number; active: boolean }
export interface Blob {
  x: number; y: number; vx: number; vy: number; r: number;
  hx: number; hy: number; ax: number; ay: number;
  fx: number; fy: number; ph: number;
}
export interface ForceOptions { radius: number; strength: number;
  max: number }

export const DEFAULT_FORCE: ForceOptions = { radius: 0.7, strength: 5,
  max: MAX_FORCE };

/** The loop angle: one turn every LOOP_SECONDS, so frame 0 = frame 12. */
export const loopAngle = (timeS: number): number =>
  (2 * Math.PI * (timeS % LOOP_SECONDS)) / LOOP_SECONDS;

const limit = (x: number, y: number, max: number): [number, number] => {
  const m = Math.hypot(x, y);
  return m > max ? [(x / m) * max, (y / m) * max] : [x, y];
};

/** Push away from the pointer; never longer than `max`, never NaN. */
export function pointerForce(x: number, y: number, p: Pointer,
  o: ForceOptions = DEFAULT_FORCE): [number, number] {
  if (!p.active || !Number.isFinite(p.x + p.y)) return [0, 0];
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d >= o.radius) return [0, 0];
  const k = (1 - d / o.radius) ** 2 * o.strength;
  if (d < 1e-6) return [0, 0];
  return limit((dx / d) * k, (dy / d) * k, Math.max(0, o.max));
}

/** Blobs on their own whole-number loops; same seed, same blobs. */
export function makeBlobs(seed: number, count: number,
  aspect: number, maxCount = 8): Blob[] {
  const n = Math.round(clamp(count, 3, maxCount)), rand = rng(seed);
  const out: Blob[] = [];
  for (let i = 0; i < n; i++) {
    const hx = (rand() * 2 - 1) * aspect * 0.55, hy = (rand() * 2 - 1) * 0.5;
    out.push({ x: hx, y: hy, vx: 0, vy: 0, r: 0.2 + rand() * 0.14, hx, hy,
      ax: 0.12 + rand() * 0.22, ay: 0.1 + rand() * 0.2,
      fx: 1 + Math.floor(rand() * 3), fy: 1 + Math.floor(rand() * 3),
      ph: rand() * Math.PI * 2 });
  }
  return out;
}

/** Where a blob rests at time t: a Lissajous loop around its home. */
export const homeAt = (b: Blob, t: number): [number, number] => {
  const a = loopAngle(t);
  return [b.hx + b.ax * Math.sin(a * b.fx + b.ph),
    b.hy + b.ay * Math.cos(a * b.fy + b.ph * 1.7)];
};

/** One frame: spring home, plus the pointer, with speed and place capped. */
export function stepBlobs(blobs: Blob[], t: number, dt: number,
  aspect: number, p: Pointer, o: ForceOptions = DEFAULT_FORCE): void {
  const h = clamp(dt, 0, MAX_DT);
  for (const b of blobs) {
    const [tx, ty] = homeAt(b, t), [fx, fy] = pointerForce(b.x, b.y, p, o);
    b.vx = (b.vx + ((tx - b.x) * 9 + fx) * h) * Math.exp(-3.2 * h);
    b.vy = (b.vy + ((ty - b.y) * 9 + fy) * h) * Math.exp(-3.2 * h);
    [b.vx, b.vy] = limit(b.vx, b.vy, MAX_SPEED);
    b.x = clamp(b.x + b.vx * h, -aspect, aspect);
    b.y = clamp(b.y + b.vy * h, -1, 1);
  }
}

/** Pointer in the shader's space: y up, x scaled by the aspect ratio. */
export function toSpace(px: number, py: number, w: number,
  h: number): [number, number] {
  const m = Math.max(1, Math.min(w, h));
  return [((px - w / 2) / m) * 2, (-(py - h / 2) / m) * 2];
}

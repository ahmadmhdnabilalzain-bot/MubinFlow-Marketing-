// The particle emitter: every particle is a closed-form function of
// the seed, its slot number and the frame, so nothing is kept between
// frames and the same frame is the same pixels on every run. A slot
// holds at most one particle alive at a time, so the count can never
// pass the number of slots, which is the smaller of count and cap.
import type { Canvas, Safe } from '../../node';

export type Kind = 'confetti' | 'dust' | 'sparks';

export interface Props {
  kind: Kind;
  seed: number;
  count: number;
  cap: number;
  x: number;
  y: number;
  area: number;
  angle: number;
  spread: number;
  speed: number;
  gravity: number;
  drag: number;
  size: number;
  spin: number;
  sway: number;
  delay: number;
  burst: number;
  life: number;
  loop: boolean;
  clamp: boolean;
  opacity: number;
  color: string;
  accent: string;
  tint: string;
}

/** One particle at one frame, in canvas pixels. */
export interface Particle {
  slot: number;
  x: number;
  y: number;
  /** Half the longest side, pixels (what clamp keeps inside). */
  r: number;
  size: number;
  rot: number;
  /** Confetti turning over: -1 to 1 across the short side. */
  flip: number;
  alpha: number;
  colour: 0 | 1 | 2;
  /** Unit direction of travel (sparks draw along it). */
  dx: number;
  dy: number;
  age: number;
}

export interface Env {
  canvas: Pick<Canvas, 'width' | 'height'>;
  safe: Safe;
  fps: number;
}

/** Small seeded generator: the same seed gives the same run. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mix = (seed: number, slot: number): number =>
  Math.imul((seed ^ 0x9e3779b9) >>> 0, 0x85ebca6b)
  ^ Math.imul((slot + 1) >>> 0, 0xc2b2ae35);

/** The eight draws of a slot, always taken in the same order. */
export const drawsOf = (seed: number, slot: number): number[] => {
  const r = mulberry32(mix(seed, slot));
  return Array.from({ length: 8 }, r);
};

/** Slots the emitter owns: never more than the cap. */
export const slotsOf = (pr: Pick<Props, 'count' | 'cap'>): number =>
  Math.max(0, Math.min(Math.floor(pr.count), Math.floor(pr.cap)));

/** Seconds since the slot's particle was born, or -1 when none is
 * alive (not yet born, or past its life with loop off). */
export function ageOf(
  pr: Props, u: readonly number[], fps: number, frame: number,
): number {
  const life = pr.life;
  const wave = pr.kind === 'confetti' || pr.kind === 'sparks'
    ? pr.burst : life;
  const birth = pr.delay + (u[0] as number) * wave;
  const f = frame - birth;
  if (f < 0) return -1;
  if (pr.loop) return (((f % life) + life) % life) / fps;
  return f > life ? -1 : f / fps;
}

/** Inside the safe canvas, the whole particle: a hard clamp. */
export function clampTo(
  x: number, y: number, r: number, env: Env,
): [number, number] {
  const { width: w, height: h } = env.canvas;
  const lo = (a: number, b: number, v: number): number =>
    a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v));
  return [lo(env.safe.left + r, w - env.safe.right - r, x),
    lo(env.safe.top + r, h - env.safe.bottom - r, y)];
}

const RAD = Math.PI / 180;

/** Position and heading by drag and gravity, closed form. */
export function ballistic(
  v0: number, theta: number, g: number, k: number, t: number,
): { dx: number; dy: number; ux: number; uy: number } {
  const kk = Math.max(k, 1e-3);
  const vx = v0 * Math.sin(theta);
  const vy = -v0 * Math.cos(theta);
  const vt = g / kk;
  const e = Math.exp(-kk * t);
  const ux = vx * e;
  const uy = vt + (vy - vt) * e;
  return { dx: (vx / kk) * (1 - e),
    dy: vt * t + ((vy - vt) / kk) * (1 - e), ux, uy };
}

export const headingOf = (p: Props, u: readonly number[]): number =>
  (p.angle + ((u[1] as number) - 0.5) * p.spread) * RAD;

/** Every particle alive at a frame (fractional frames allowed). */
export function particlesAt(
  pr: Props, env: Env, frame: number,
  place: (pr: Props, u: readonly number[], t: number, env: Env,
    slot: number) => Particle,
): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < slotsOf(pr); i++) {
    const u = drawsOf(pr.seed, i);
    const t = ageOf(pr, u, env.fps, frame);
    if (t < 0) continue;
    const q = place(pr, u, t, env, i);
    if (q.alpha <= 0) continue;
    if (pr.clamp) [q.x, q.y] = clampTo(q.x, q.y, q.r, env);
    out.push(q);
  }
  return out;
}

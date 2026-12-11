// The physics of the field, in one place a test can read. Particles
// flow along the page's reading direction toward a membrane. Every
// fourth one is salt: it cannot pass, slides along the membrane and
// leaves as brine. The rest pass, slow down and run clean. The two
// shader versions follow this file line by line.
import type { Frame } from "./types";

export const MEMBRANE = 0.18;   // membrane position, times the aspect
export const POINTER_R = 0.35;  // pointer push radius
export const isSalt = (i: number): boolean => i % 4 === 0;

// PCG hash on 32 bits, the same as in WGSL and GLSL.
export function hash(n: number): number {
  let h = (Math.imul(n >>> 0, 747796405) + 2891336453) >>> 0;
  h = Math.imul(((h >>> ((h >>> 28) + 4)) ^ h) >>> 0, 277803737) >>> 0;
  h = ((h >>> 22) ^ h) >>> 0;
  return h / 4294967296;
}

const flow = (x: number, y: number, t: number): [number, number] =>
  [0.12 * Math.sin(y * 2.3 + t * 0.4), 0.12 * Math.cos(x * 1.9 - t * 0.35)];

// Four floats per particle: x, y, vx, vy. Salt starts before the
// membrane so the rule holds from the first frame.
export function initialState(n: number, aspect: number, dir: 1 | -1):
  Float32Array {
  const out = new Float32Array(n * 4);
  const mem = MEMBRANE * aspect;
  for (let i = 0; i < n; i++) {
    const hi = isSalt(i) ? mem : aspect + 0.05;
    const s = -aspect - 0.05 + hash(i * 3 + 1) * (hi + aspect + 0.05);
    out[i * 4] = s * dir;
    out[i * 4 + 1] = hash(i * 3 + 2) * 2 - 1;
    out[i * 4 + 2] = dir * 0.3;
  }
  return out;
}

// One step of one particle, as the shaders do it. Used by the tests.
export function step(s: Float32Array, i: number, f: Frame): void {
  const o = i * 4, mem = MEMBRANE * f.aspect;
  let x = s[o]!, y = s[o + 1]!, vx = s[o + 2]!, vy = s[o + 3]!;
  const salt = isSalt(i), along = x * f.dir;
  const [fx, fy] = flow(x, y, f.t);
  let tx = f.dir * 0.34 + fx, ty = fy;
  if (along > mem) { tx = f.dir * 0.17 + fx * 0.5; ty = fy * 0.5; }
  if (salt && along > mem - 0.05) {
    tx = -f.dir * 0.04; ty = (hash(i) > 0.5 ? 1 : -1) * 0.45;
  }
  const dx = x - f.px, dy = y - f.py, r = Math.hypot(dx, dy);
  if (f.on && r < POINTER_R && r > 0.0001) {
    tx += (dx / r) * (POINTER_R - r) * 3; ty += (dy / r) * (POINTER_R - r) * 3;
  }
  const k = 1 - Math.exp(-f.dt * 3);
  vx += (tx - vx) * k; vy += (ty - vy) * k;
  x += vx * f.dt; y += vy * f.dt;
  if (salt && x * f.dir > mem) x = mem * f.dir;
  const gone = x * f.dir > f.aspect + 0.15 || Math.abs(y) > 1.08 ||
    x * f.dir < -f.aspect - 0.4;
  if (gone) {
    x = -f.dir * (f.aspect + 0.05);
    y = hash(i * 7919 + Math.floor(f.t * 60)) * 2 - 1;
    vx = f.dir * 0.3; vy = 0;
  }
  s[o] = x; s[o + 1] = y; s[o + 2] = vx; s[o + 3] = vy;
}

// Uniform block shared by both shaders: nine floats.
export function pack(f: Frame, active: number, h: number): Float32Array {
  return new Float32Array([f.dt, f.t, f.aspect, f.dir, f.px, f.py,
    f.on ? 1 : 0, active, f.sizePx / Math.max(h, 1)]);
}

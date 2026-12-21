// The poster frame: a fixed still of each liquid look, drawn on the CPU
// from the same blobs, lattice and mask as the live frame. It is what
// reduced motion, a data saver and a browser with no WebGL show, so no
// path ends with a blank box. `isBlank` is the check for black frames.
import { hexToRgb } from "../../../../brand-kit/src/colour";
import { clamp } from "../../scenes/math";
import { fieldAt, THRESHOLD } from "./metaballs";
import { nearestRoot, spikeTarget, CELL } from "./ferro";
import type { Mask } from "./metal-paint";
import { homeAt, makeBlobs } from "./sim";

export interface Palette { base: string; mid: string; hi: string; acc: string }
export interface Frame { width: number; height: number;
  data: Uint8ClampedArray }
type V3 = [number, number, number];

/** Brass on warm ink: tinted neutrals, one accent, no blue-purple. */
export const BRASS: Palette = { base: "#16130f", mid: "#8a8274",
  hi: "#ece6d8", acc: "#c9a66b" };
export const STILL_AT = 3;

const rgb = (hex: string): V3 =>
  hexToRgb(hex).map((v) => v / 255) as V3;
const mixc = (a: V3, b: V3, t: number): V3 =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t];

/** Metal shading for a surface normal; the CPU twin of the shader. */
export function metalShade(n: V3, pal: Palette, glow = 1): V3 {
  const l = Math.hypot(...n) || 1, nx = n[0] / l, ny = n[1] / l, nz = n[2] / l;
  const rx = -2 * nz * nx, ry = -2 * nz * ny;
  const env = 0.5 + 0.5 * ry, sp = Math.max(rx * 0.55 + ry * 0.83, 0) ** 10;
  const base = rgb(pal.base), mid = rgb(pal.mid), hi = rgb(pal.hi);
  const acc = rgb(pal.acc);
  const c = mixc(mixc(base, mid, env), hi, env * env * 0.8);
  const add = (i: 0 | 1 | 2) => (acc[i] * sp * 0.55 + hi[i] * env ** 6 *
    0.2) * glow;
  return [c[0] + add(0), c[1] + add(1), c[2] + add(2)];
}

const put = (f: Frame, i: number, c: V3, a = 1) => {
  f.data[i] = clamp(c[0]) * 255; f.data[i + 1] = clamp(c[1]) * 255;
  f.data[i + 2] = clamp(c[2]) * 255; f.data[i + 3] = clamp(a) * 255;
};
const blank = (w: number, h: number): Frame =>
  ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
const space = (x: number, y: number, w: number,
  h: number): [number, number] => {
  const m = Math.min(w, h);
  return [((x + 0.5 - w / 2) / m) * 2, (-(y + 0.5 - h / 2) / m) * 2];
};

export function posterMetaballs(w: number, h: number, pal = BRASS,
  seed = 7, count = 6): Frame {
  const aspect = w / Math.min(w, h), blobs = makeBlobs(seed, count, aspect);
  for (const b of blobs) [b.x, b.y] = homeAt(b, STILL_AT);
  const f = blank(w, h), base = rgb(pal.base), e = 0.01;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [px, py] = space(x, y, w, h), v = fieldAt(blobs, px, py);
    const gx = (fieldAt(blobs, px + e, py) - fieldAt(blobs, px - e, py)) /
      (2 * e), gy = (fieldAt(blobs, px, py + e) -
      fieldAt(blobs, px, py - e)) / (2 * e);
    const hh = clamp((v - THRESHOLD) / 2.4);
    const m = metalShade([-gx * 0.035, -gy * 0.035, 1], pal);
    const cov = clamp((v - 0.96) / 0.08);
    const bg = base.map((q) => q * (1 - 0.12 * Math.hypot(px, py) / 2));
    put(f, (y * w + x) * 4, mixc(bg as V3,
      mixc(base, m, 0.35 + 0.65 * hh), cov));
  }
  return f;
}

export function posterFerro(w: number, h: number, pal = BRASS): Frame {
  const f = blank(w, h), base = rgb(pal.base);
  const mag = { x: 0.25, y: 0.05, active: true };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [px, py] = space(x, y, w, h), [cx, cy] = nearestRoot(px, py);
    const hh = spikeTarget(cx, cy, mag), r = Math.hypot(px - cx, py - cy);
    const rs = CELL * 0.5 * (0.55 + 0.45 * hh);
    const cone = clamp(1 - r / rs), z = hh * cone * cone;
    const k = r > 1e-4 ? (hh * cone * 1.9) / r : 0;
    const m = metalShade([(px - cx) * k, (py - cy) * k, 0.7], pal, 1.3);
    const pool = base.map((q) => q * (1 - 0.15 * Math.hypot(px, py))) as V3;
    put(f, (y * w + x) * 4, mixc(pool, m, clamp(z / 0.08)));
  }
  return f;
}

const hash = (x: number, y: number): number => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * u;
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) -
    hash(ix, iy + 1)) * u;
  return a + (b - a) * v;
}
function fbm(x: number, y: number): number {
  let a = 0.5, t = 0, px = x, py = y;
  for (let i = 0; i < 4; i++) {
    t += a * noise(px, py); px = px * 2.03 + 7.1; py = py * 2.03 + 7.1;
    a *= 0.5;
  }
  return t;
}
const height = (x: number, y: number): number => {
  const wx = fbm(x + 0.3, y), wy = fbm(x + 5.2, y + 1.3);
  return fbm(x * 1.2 + (wx - 0.5) * 1.7, y * 1.2 + (wy - 0.5) * 1.7);
};

/** Metal paint inside the mask; clear everywhere else. */
export function posterMetal(mask: Mask, pal = BRASS): Frame {
  const { width: w, height: h } = mask, f = blank(w, h), e = 0.02;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = mask.alpha[y * w + x] ?? 0;
    if (a === 0) continue;
    const [px, py] = space(x, y, w, h), qx = px * 1.6, qy = py * 1.6;
    const z = height(qx, qy);
    const nx = -((height(qx + e, qy) - z) / e) * 0.09;
    const ny = -((height(qx, qy + e) - z) / e) * 0.09;
    put(f, (y * w + x) * 4, metalShade([nx, ny, 1], pal), a / 255);
  }
  return f;
}

/** True when a frame is black or empty: no lit pixel worth the name. */
export function isBlank(f: Frame, litBelow = 0.02): boolean {
  let lit = 0, seen = 0;
  for (let i = 0; i < f.data.length; i += 4) {
    if (f.data[i + 3] === 0) continue;
    seen++;
    const sum = (f.data[i] ?? 0) + (f.data[i + 1] ?? 0) + (f.data[i + 2] ?? 0);
    if (sum / 765 > 0.08) lit++;
  }
  return seen === 0 || lit / seen < litBelow;
}

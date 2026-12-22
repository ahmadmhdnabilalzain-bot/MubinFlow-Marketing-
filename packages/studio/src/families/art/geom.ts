// Small pure geometry for the art-film: affine matrices, easings,
// seeded noise and the silhouettes as point rings that can be morphed.
import { bezier } from '../../core';
import type { Shape } from './types';

/** SVG matrix [a, b, c, d, e, f]. */
export type Mat = [number, number, number, number, number, number];
export type Pt = [number, number];

export const IDENT: Mat = [1, 0, 0, 1, 0, 0];
export const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

/** Translate, then rotate (degrees), then scale. */
export function pose(x: number, y: number, rot = 0, sx = 1,
  sy = sx): Mat {
  const r = (rot * Math.PI) / 180;
  return [Math.cos(r) * sx, Math.sin(r) * sx, -Math.sin(r) * sy,
    Math.cos(r) * sy, x, y];
}

export const apply = (m: Mat, [x, y]: Pt): Pt =>
  [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

export const scaleOf = (m: Mat): number => Math.hypot(m[0], m[1]);

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
/** 0 before `at`, 1 after `at + dur`, eased between. */
export const ramp = (f: number, at: number, dur: number,
  c: [number, number, number, number] = [0.16, 1, 0.3, 1]): number =>
  bezier(c, clamp01((f - at) / dur));
export const snap = (f: number, at: number, dur = 16): number =>
  ramp(f, at, dur, [0.34, 1.56, 0.64, 1]);
export const inOut = (f: number, at: number, dur: number): number =>
  ramp(f, at, dur, [0.65, 0, 0.35, 1]);
export const accel = (f: number, at: number, dur: number): number =>
  ramp(f, at, dur, [0.55, 0, 1, 0.45]);
/** A decaying wobble started at `at`, -1..1. */
export function shake(f: number, at: number, hz = 0.9, fade = 9): number {
  const t = f - at;
  return t < 0 ? 0 : Math.sin(t * hz * 2) * Math.exp(-t / fade);
}

/** Deterministic 0..1 from an integer. */
export const rand = (i: number): number => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const POINTS = 96;

/** Radius of each silhouette at angle `a`, for a unit half-size. */
function radius(shape: Shape, a: number): number {
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const sq = (n: number) => (c ** n + s ** n) ** (-1 / n);
  const poly = (n: number, turn: number) => {
    const k = (2 * Math.PI) / n;
    const t = (((a + turn) % k) + k) % k - k / 2;
    return Math.cos(k / 2) / Math.cos(t);
  };
  if (shape === 'disc' || shape === 'ring') return 1;
  if (shape === 'block') return 0.92 * sq(14);
  if (shape === 'pill') return 1 / ((c / 1.18) ** 4 + (s / 0.78) ** 4)
    ** 0.25;
  if (shape === 'hex') return 1.12 * poly(6, 0);
  if (shape === 'wedge') return 1.3 * poly(3, Math.PI / 2);
  if (shape === 'arch') return Math.sin(a) < 0 ? 1 : 0.95 * sq(10);
  return 0.94 * sq(12); // sheet: a square whose corner is folded away
}

/** The silhouette as POINTS points around (0,0), half-size `r`. */
export function ring(shape: Shape, r: number): Pt[] {
  return Array.from({ length: POINTS }, (_v, i) => {
    const a = (i / POINTS) * 2 * Math.PI;
    let k = radius(shape, a) * r;
    let x = Math.cos(a) * k;
    let y = Math.sin(a) * k;
    const fold = x - y - r * 1.34;
    if (shape === 'sheet' && fold > 0) { x -= fold / 2; y += fold / 2; }
    return [x, y] as Pt;
  });
}

export const morph = (a: Pt[], b: Pt[], t: number): Pt[] => a.map((p, i) => {
  const q = b[i] ?? p;
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
});

export const path = (pts: Pt[], close = true): string => `M${pts.map((p) =>
  `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;

export function bounds(pts: Pt[]): { x0: number; y0: number; x1: number;
  y1: number } {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs),
    y1: Math.max(...ys) };
}

// Pure maths for the scene blocks. No three.js here, so every
// function is proved by a plain unit test.
export type Vec3 = [number, number, number];

export const clamp = (v: number, lo = 0, hi = 1): number =>
  Math.min(hi, Math.max(lo, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const easeInOut = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

// Frame-rate independent smoothing toward a target.
export function damp(cur: number, target: number, lambda: number,
  dt: number): number {
  return lerp(cur, target, 1 - Math.exp(-lambda * dt));
}

// Seeded generator: the same seed always draws the same shape.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// How far a section has been scrolled through, 0 to 1. A tall
// section with a sticky child gives `height - viewport` of travel.
export function sectionProgress(top: number, height: number,
  viewport: number): number {
  const travel = Math.max(1, height - viewport);
  return clamp(-top / travel);
}

// Uniform Catmull-Rom through the points; t runs 0 to 1 over the path.
export function pathPoint(pts: readonly Vec3[], t: number): Vec3 {
  const n = pts.length;
  if (n === 0) return [0, 0, 0];
  if (n === 1) return [...pts[0]!] as Vec3;
  const f = clamp(t) * (n - 1);
  const i = Math.min(n - 2, Math.floor(f));
  const u = f - i;
  const p = (k: number) => pts[clamp(k, 0, n - 1)]!;
  const out: Vec3 = [0, 0, 0];
  for (let a = 0; a < 3; a++) {
    const p0 = p(i - 1)[a]!, p1 = p(i)[a]!, p2 = p(i + 1)[a]!,
      p3 = p(i + 2)[a]!;
    out[a] = 0.5 * (2 * p1 + (p2 - p0) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u +
      (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
  }
  return out;
}

// Mirror the sideways axis for right-to-left layouts.
export const mirrorX = (v: Vec3, rtl: boolean): Vec3 =>
  rtl ? [-v[0], v[1], v[2]] : v;

// Camera distance that fits a bounding sphere in view.
export function fitDistance(radius: number, fovDeg: number,
  aspect: number): number {
  const v = (fovDeg * Math.PI) / 180;
  const h = Math.atan(Math.tan(v / 2) * Math.min(1, aspect));
  return radius / Math.sin(h);
}

// Models over the byte budget are refused before they are parsed.
export const withinBudget = (bytes: number | null, max: number): boolean =>
  bytes === null || bytes <= max;

// Pointer pull on a grid cell: 1 at the pointer, 0 at the radius.
export function influence(dx: number, dy: number, radius: number): number {
  const d = Math.hypot(dx, dy);
  return d >= radius ? 0 : easeInOut(1 - d / radius);
}

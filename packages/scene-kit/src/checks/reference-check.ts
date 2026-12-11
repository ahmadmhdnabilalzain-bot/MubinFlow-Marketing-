// Free reference check: compares a cheap local still with the
// client's reference picture and refuses, with the differences, when
// it misses. No paid render runs until this passes.
import type { Raster } from "../textures/raster";

export interface ReferenceLimits {
  /** Largest allowed colour distance (CIE76 delta E) on a brand colour. */
  maxColourDelta: number;
  /** Largest allowed shift of the subject centre, as a share of size. */
  maxCentreShift: number;
  /** Largest allowed difference in subject width or height share. */
  maxSizeShift: number;
  /** Smallest share of the frame the subject must fill. */
  minSubjectShare: number;
}

export const DEFAULT_LIMITS: ReferenceLimits = {
  maxColourDelta: 18, maxCentreShift: 0.12, maxSizeShift: 0.2,
  minSubjectShare: 0.02,
};

export interface Subject {
  share: number;
  cx: number; cy: number;
  w: number; h: number;
}

export interface ReferenceReport {
  ok: boolean;
  differences: string[];
  subjectStill: Subject;
  subjectReference: Subject;
}

type Lab = [number, number, number];

function lin(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function hexToLab(hex: string): Lab {
  const n = parseInt(hex.slice(1), 16);
  return rgbToLab((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

export function rgbToLab(r: number, g: number, b: number): Lab {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const xyz = [(0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047,
    0.2126 * R + 0.7152 * G + 0.0722 * B,
    (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883];
  const f = xyz.map((t) => (t > 0.008856 ? Math.cbrt(t)
    : 7.787 * t + 16 / 116));
  return [116 * f[1]! - 16, 500 * (f[0]! - f[1]!), 200 * (f[1]! - f[2]!)];
}

export const deltaE = (a: Lab, b: Lab): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function pixel(r: Raster, i: number): [number, number, number] {
  return [r.data[i * 4]!, r.data[i * 4 + 1]!, r.data[i * 4 + 2]!];
}

/** The background is the average of the four corner patches. */
function background(r: Raster): Lab {
  const k = Math.max(1, Math.floor(Math.min(r.w, r.h) / 16));
  let sum: [number, number, number] = [0, 0, 0], n = 0;
  for (const [x0, y0] of [[0, 0], [r.w - k, 0], [0, r.h - k],
    [r.w - k, r.h - k]] as const) {
    for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) {
      const p = pixel(r, y * r.w + x);
      sum = [sum[0] + p[0], sum[1] + p[1], sum[2] + p[2]]; n++;
    }
  }
  return rgbToLab(sum[0] / n, sum[1] / n, sum[2] / n);
}

/** Pixels that differ from the background are the subject. */
export function findSubject(r: Raster, threshold = 12): Subject {
  const bg = background(r);
  let x0 = r.w, x1 = -1, y0 = r.h, y1 = -1, count = 0;
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
    const p = pixel(r, y * r.w + x);
    if (deltaE(rgbToLab(p[0], p[1], p[2]), bg) < threshold) continue;
    count++;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (count === 0) return { share: 0, cx: 0.5, cy: 0.5, w: 0, h: 0 };
  return { share: count / (r.w * r.h), cx: (x0 + x1 + 1) / 2 / r.w,
    cy: (y0 + y1 + 1) / 2 / r.h, w: (x1 - x0 + 1) / r.w,
    h: (y1 - y0 + 1) / r.h };
}

/** Distance from a brand colour to the nearest colour in the subject. */
export function nearestColourDelta(r: Raster, hex: string): number {
  const want = hexToLab(hex), bg = background(r);
  let best = Infinity;
  const seen = new Set<number>();
  for (let i = 0; i < r.w * r.h; i++) {
    const p = pixel(r, i);
    const key = (p[0] >> 3) << 10 | (p[1] >> 3) << 5 | (p[2] >> 3);
    if (seen.has(key)) continue;
    seen.add(key);
    const lab = rgbToLab(p[0], p[1], p[2]);
    if (deltaE(lab, bg) < 12 && deltaE(want, bg) >= 12) continue;
    best = Math.min(best, deltaE(lab, want));
  }
  return best;
}

function framing(a: Subject, b: Subject, l: ReferenceLimits): string[] {
  const d: string[] = [];
  const shift = Math.hypot(a.cx - b.cx, a.cy - b.cy);
  if (shift > l.maxCentreShift) d.push(`subject centre is ${pct(shift)} off `
    + `the reference (still ${xy(a)}, reference ${xy(b)}): reframe`);
  for (const [k, name] of [["w", "width"], ["h", "height"]] as const) {
    if (Math.abs(a[k] - b[k]) > l.maxSizeShift) d.push(`subject ${name} is `
      + `${pct(a[k])} of the frame, reference ${pct(b[k])}: move the camera`);
  }
  return d;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const xy = (s: Subject) => `${pct(s.cx)},${pct(s.cy)}`;

export function checkReference(still: Raster, reference: Raster,
  brand: string[], limits: ReferenceLimits = DEFAULT_LIMITS): ReferenceReport {
  const a = findSubject(still), b = findSubject(reference);
  const differences: string[] = [];
  const min = limits.minSubjectShare;
  if (a.share < min / 4) differences.push(
    `subject not found: it fills ${pct(a.share)} of the still, `
    + `needs ${pct(min)}`);
  else {
    if (a.share < min) differences.push(
      `subject is too small: it fills ${pct(a.share)}, needs ${pct(min)}`);
    differences.push(...framing(a, b, limits));
  }
  for (const hex of brand) {
    const de = nearestColourDelta(still, hex);
    if (de > limits.maxColourDelta) differences.push(
      `brand colour ${hex} is missing: nearest is ${de.toFixed(1)} away, `
      + `limit ${limits.maxColourDelta}: fix the material or the light`);
  }
  return { ok: differences.length === 0, differences,
    subjectStill: a, subjectReference: b };
}

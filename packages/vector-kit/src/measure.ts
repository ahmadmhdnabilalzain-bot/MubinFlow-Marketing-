// Pixel measuring shared by the small-size check and the weight match.
// Everything works on a binary grid: ink is 1, paper is 0.
import type { Raster } from "./render";

export type Grid = { w: number; h: number; ink: Uint8Array };

/** One run of equal pixels along a row or column. `bounded` is true when
 *  the opposite value sits at both ends (the run does not reach an edge).
 *  `id` is the component label of the run, when labels were given. */
export type Run = { len: number; bounded: boolean; id: number };

export function binary(r: Raster, cut = 128): Grid {
  const ink = new Uint8Array(r.width * r.height);
  for (let i = 0; i < ink.length; i++) {
    ink[i] = r.rgba[i * 4 + 3]! >= cut ? 1 : 0;
  }
  return { w: r.width, h: r.height, ink };
}

/** Runs of `value` along rows ("h") or columns ("v"). */
export function runs(g: Grid, value: 0 | 1, dir: "h" | "v",
  labels?: Int32Array): Run[] {
  const outer = dir === "h" ? g.h : g.w, inner = dir === "h" ? g.w : g.h;
  const step = dir === "h" ? 1 : g.w, jump = dir === "h" ? g.w : 1;
  const out: Run[] = [];
  for (let o = 0; o < outer; o++) {
    let start = -1;
    for (let i = 0; i <= inner; i++) {
      const at = o * jump + i * step;
      const hit = i < inner && g.ink[at] === value;
      if (hit && start < 0) start = i;
      if (!hit && start >= 0) {
        const first = o * jump + start * step;
        out.push({ len: i - start, bounded: start > 0 && i < inner,
          id: labels ? labels[first]! : 0 });
        start = -1;
      }
    }
  }
  return out;
}

/** Label 4-connected regions of `value`; others stay -1. `border[id]`
 *  says whether the region touches the edge of the grid. */
export function components(g: Grid, value: 0 | 1) {
  const labels = new Int32Array(g.ink.length).fill(-1);
  const border: boolean[] = [];
  const stack = new Int32Array(g.ink.length);
  for (let s = 0; s < g.ink.length; s++) {
    if (labels[s] !== -1 || g.ink[s] !== value) continue;
    const id = border.length;
    border.push(false);
    let top = 0;
    stack[top++] = s;
    labels[s] = id;
    while (top > 0) {
      const i = stack[--top]!, x = i % g.w, y = (i / g.w) | 0;
      if (x === 0 || y === 0 || x === g.w - 1 || y === g.h - 1) {
        border[id] = true;
      }
      const near = [x > 0 ? i - 1 : -1, x < g.w - 1 ? i + 1 : -1,
        y > 0 ? i - g.w : -1, y < g.h - 1 ? i + g.w : -1];
      for (const j of near) {
        if (j < 0 || labels[j] !== -1 || g.ink[j] !== value) continue;
        labels[j] = id;
        stack[top++] = j;
      }
    }
  }
  return { labels, border, count: border.length };
}

export function percentile(values: number[], p: number): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))]!;
}

/** Mean over ink pixels of the shorter of the row run and column run
 *  through the pixel: the local stroke thickness, whichever way the
 *  stroke runs. Works on a binary grid, so overlaps do not count twice. */
export function meanThickness(g: Grid): number {
  const hr = new Int32Array(g.ink.length), vr = new Int32Array(g.ink.length);
  fillRuns(g, hr, "h");
  fillRuns(g, vr, "v");
  let sum = 0, n = 0;
  for (let i = 0; i < g.ink.length; i++) {
    if (g.ink[i] !== 1) continue;
    sum += Math.min(hr[i]!, vr[i]!);
    n++;
  }
  return n ? sum / n : 0;
}

function fillRuns(g: Grid, out: Int32Array, dir: "h" | "v"): void {
  const outer = dir === "h" ? g.h : g.w, inner = dir === "h" ? g.w : g.h;
  const step = dir === "h" ? 1 : g.w, jump = dir === "h" ? g.w : 1;
  for (let o = 0; o < outer; o++) {
    let start = -1;
    for (let i = 0; i <= inner; i++) {
      const hit = i < inner && g.ink[o * jump + i * step] === 1;
      if (hit && start < 0) start = i;
      if (hit || start < 0) continue;
      for (let k = start; k < i; k++) out[o * jump + k * step] = i - start;
      start = -1;
    }
  }
}

const FAR = 1e20;

/** Squared distance from every pixel to the nearest pixel where `feature`
 *  is 1 (exact; the two-pass lower-envelope method). */
export function distanceSq(g: Grid, feature: 0 | 1): Float64Array {
  const d = new Float64Array(g.ink.length);
  for (let i = 0; i < d.length; i++) d[i] = g.ink[i] === feature ? 0 : FAR;
  const len = Math.max(g.w, g.h);
  const buf = { f: new Float64Array(len), out: new Float64Array(len),
    v: new Int32Array(len), z: new Float64Array(len + 1) };
  for (let x = 0; x < g.w; x++) line(d, x, g.w, g.h, buf);
  for (let y = 0; y < g.h; y++) line(d, y * g.w, 1, g.w, buf);
  return d;
}

type Buf = { f: Float64Array; out: Float64Array; v: Int32Array;
  z: Float64Array };

function line(d: Float64Array, at: number, step: number, n: number,
  b: Buf): void {
  for (let i = 0; i < n; i++) b.f[i] = d[at + i * step]!;
  let k = 0;
  b.v[0] = 0; b.z[0] = -FAR; b.z[1] = FAR;
  for (let q = 1; q < n; q++) {
    let s = cut(b.f, q, b.v[k]!);
    while (s <= b.z[k]!) { k--; s = cut(b.f, q, b.v[k]!); }
    k++;
    b.v[k] = q; b.z[k] = s; b.z[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (b.z[k + 1]! < q) k++;
    const r = b.v[k]!;
    d[at + q * step] = (q - r) * (q - r) + b.f[r]!;
  }
}

function cut(f: Float64Array, q: number, p: number): number {
  return ((f[q]! + q * q) - (f[p]! + p * p)) / (2 * q - 2 * p);
}

/** Grow the ink by `r` px on every edge (or shrink it, if r is negative),
 *  by exact distance. Overlapping shapes are already one ink, so inner
 *  edges do not eat into it. */
export function offsetInk(g: Grid, r: number): Grid {
  if (r === 0) return g;
  const grow = r > 0, d = distanceSq(g, grow ? 1 : 0), cut2 = r * r;
  const ink = new Uint8Array(g.ink.length);
  for (let i = 0; i < ink.length; i++) {
    ink[i] = grow ? (d[i]! <= cut2 ? 1 : 0)
      : (g.ink[i] === 1 && d[i]! > cut2 ? 1 : 0);
  }
  return { w: g.w, h: g.h, ink };
}

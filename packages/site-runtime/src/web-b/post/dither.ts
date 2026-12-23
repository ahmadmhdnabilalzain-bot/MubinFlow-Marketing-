// Dither for the last step of the picture. A smooth sky or a soft glow
// has fewer than 256 steps between two colours, so an 8-bit canvas
// shows bands. Adding a per-pixel threshold before the last rounding
// trades the bands for fine grain. Two tables: an ordered Bayer matrix
// (cheap, regular) and blue noise made by void-and-cluster (no pattern
// the eye can lock on to). The CPU maths below is the same as the
// shader's, so a test can measure the banding on a ramp.
import { DataTexture, FloatType, NearestFilter, RedFormat,
  RepeatWrapping } from "three";

// Thresholds in (0,1): (rank + 0.5) / size^2, every rank used once.
export interface DitherTable { size: number; data: Float32Array }

export function bayer(size: number): DitherTable {
  if (size < 2 || (size & (size - 1)) !== 0) throw new Error("bayer: 2^n");
  let m = [[0, 2], [3, 1]];
  while (m.length < size) {
    const n = m.length, next: number[][] = [];
    for (let y = 0; y < n * 2; y++) next.push(new Array<number>(n * 2).fill(0));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = m[y]![x]! * 4;
      next[y]![x] = v; next[y]![x + n] = v + 2;
      next[y + n]![x] = v + 3; next[y + n]![x + n] = v + 1;
    }
    m = next;
  }
  const n2 = size * size, data = new Float32Array(n2);
  m.forEach((row, y) => row.forEach((v, x) => {
    data[y * size + x] = (v + 0.5) / n2;
  }));
  return { size, data };
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wrap = (v: number, n: number): number => ((v % n) + n) % n;

// Energy a lit pixel spreads around it, wrapping at the edges so the
// table tiles with no seam.
function kernel(size: number, sigma: number) {
  const r = Math.ceil(sigma * 3), taps: Array<[number, number, number]> = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    taps.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))]);
  return (energy: Float32Array, i: number, sign: number) => {
    const x = i % size, y = (i / size) | 0;
    for (const [dx, dy, w] of taps) {
      const j = wrap(y + dy, size) * size + wrap(x + dx, size);
      energy[j] = energy[j]! + sign * w;
    }
  };
}

const pick = (on: Uint8Array, e: Float32Array, lit: 0 | 1, max: boolean) => {
  let best = -1, bv = max ? -Infinity : Infinity;
  for (let i = 0; i < on.length; i++) {
    if (on[i] !== lit) continue;
    if (max ? e[i]! > bv : e[i]! < bv) { bv = e[i]!; best = i; }
  }
  return best;
};

// Void-and-cluster (Ulichney): rank every pixel so that any threshold
// leaves points spread evenly, with no clumps and no lines.
export function blueNoise(size: number, seed = 1): DitherTable {
  const n = size * size, rand = rng(seed), spread = kernel(size, 1.9);
  const on = new Uint8Array(n), e = new Float32Array(n);
  const start = Math.max(1, Math.round(n * 0.1));
  for (let k = 0; k < start;) {
    const i = Math.floor(rand() * n);
    if (!on[i]) { on[i] = 1; spread(e, i, 1); k++; }
  }
  for (let guard = 0; guard < n * 4; guard++) { // relax to even spacing
    const c = pick(on, e, 1, true);
    on[c] = 0; spread(e, c, -1);
    const v = pick(on, e, 0, false);
    on[v] = 1; spread(e, v, 1);
    if (v === c) break;
  }
  const rank = new Float32Array(n), base = Uint8Array.from(on);
  const baseE = Float32Array.from(e);
  for (let r = start - 1; r >= 0; r--) { // phase 1: peel clusters
    const c = pick(on, e, 1, true);
    on[c] = 0; spread(e, c, -1); rank[c] = r;
  }
  on.set(base); e.set(baseE);
  let r = start;
  for (; r < n / 2; r++) { // phase 2: fill the largest voids
    const v = pick(on, e, 0, false);
    on[v] = 1; spread(e, v, 1); rank[v] = r;
  }
  e.fill(0); // phase 3: the rest are the minority, so cluster by zeros
  for (let i = 0; i < n; i++) if (!on[i]) spread(e, i, 1);
  for (; r < n; r++) {
    const c = pick(on, e, 0, true);
    on[c] = 1; spread(e, c, -1); rank[c] = r;
  }
  return { size, data: rank.map((r) => (r + 0.5) / n) };
}

export interface RampOptions {
  lo: number; hi: number; width: number; height: number;
  table?: DitherTable; levels?: number;
}

// A horizontal ramp from lo to hi (0 to 1) rounded to 8 bits, as the
// canvas would. With a table, floor(v*levels + threshold) first: the
// same line the shader runs.
export function ditherRamp(o: RampOptions): Uint8Array {
  const { width: w, height: h, lo, hi, table } = o, L = o.levels ?? 255;
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = (lo + (hi - lo) * (x / (w - 1))) * L;
    out[y * w + x] = table ? Math.floor(v + table.data[
      (y % table.size) * table.size + (x % table.size)]!) : Math.round(v);
  }
  return out;
}

export interface Banding {
  edges: number;     // columns that sit on a step of half a level or more
  plateau: number;   // widest stretch of columns within 0.1 of a level
  maxError: number;  // worst gap from the true ramp, in levels
}

// 8 columns wide is one Bayer period, so a smooth ramp stays smooth.
const AREA = 8;

// Band measure: average each column over the picture's height, then
// over 8 columns (an area average, which is what the eye does at a
// distance), and look for steps and flat stretches in the result.
export function bandingReport(px: Uint8Array, lo: number, hi: number,
  w: number, h: number, levels = 255): Banding {
  const col = new Float64Array(w);
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = 0; y < h; y++) s += px[y * w + x]!;
    col[x] = s / h;
  }
  const mean = (a: number) => {
    let s = 0;
    for (let k = a; k < a + AREA; k++) s += col[k]!;
    return s / AREA;
  };
  let edges = 0;
  for (let x = AREA; x <= w - AREA; x++)
    if (Math.abs(mean(x) - mean(x - AREA)) >= 0.5) edges++;
  const sm = Float64Array.from({ length: w - AREA + 1 }, (_, x) => mean(x));
  let plateau = 1, maxError = 0, from = 0;
  for (let x = 0; x < sm.length; x++) {
    const truth = (lo + (hi - lo) * ((x + (AREA - 1) / 2) / (w - 1))) * levels;
    maxError = Math.max(maxError, Math.abs(sm[x]! - truth));
    while (Math.abs(sm[x]! - sm[from]!) >= 0.1 || range(sm, from, x) >= 0.1)
      from++;
    plateau = Math.max(plateau, x - from + 1);
  }
  return { edges, plateau, maxError };
}

const range = (a: Float64Array, from: number, to: number): number => {
  let lo = Infinity, hi = -Infinity;
  for (let k = from; k <= to; k++) {
    lo = Math.min(lo, a[k]!); hi = Math.max(hi, a[k]!);
  }
  return hi - lo;
};

export function ditherTexture(t: DitherTable): DataTexture {
  const tex = new DataTexture(t.data, t.size, t.size, RedFormat, FloatType);
  tex.minFilter = tex.magFilter = NearestFilter;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

// Uniforms: tDiffuse, tDither, uTable (the table's side), uLevels (255
// for an 8-bit canvas), uAmount (1 on, 0 off).
export const DITHER_FRAG = `uniform sampler2D tDiffuse,tDither;
uniform float uTable,uLevels,uAmount;
varying vec2 vUv;
void main(){vec4 c=texture2D(tDiffuse,vUv);
vec2 p=(mod(floor(gl_FragCoord.xy),uTable)+.5)/uTable;
float t=texture2D(tDither,p).r;
vec3 q=floor(c.rgb*uLevels+t)/uLevels;
gl_FragColor=vec4(mix(c.rgb,q,uAmount),c.a);}`;

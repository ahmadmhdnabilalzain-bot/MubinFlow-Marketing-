// A picture as float RGBA (0..1, straight alpha) and the small tools
// every effect shares: sampling, blur, edges, noise, tone.

export interface MarketingRaster {
  readonly width: number;
  readonly height: number;
  readonly data: Float32Array;
}

export const marketingRaster = (width: number, height: number,
  data?: Float32Array): MarketingRaster => ({ width, height,
  data: data ?? new Float32Array(width * height * 4) });

export function marketingFromRgba8(width: number, height: number,
  px: ArrayLike<number>): MarketingRaster {
  const r = marketingRaster(width, height);
  for (let i = 0; i < r.data.length; i++) r.data[i] = (px[i] ?? 0) / 255;
  return r;
}

export function marketingToRgba8(r: MarketingRaster): Uint8ClampedArray {
  const out = new Uint8ClampedArray(r.data.length);
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.round(Math.min(1, Math.max(0, r.data[i] ?? 0)) * 255);
  }
  return out;
}

export const marketingClone = (r: MarketingRaster): MarketingRaster =>
  marketingRaster(r.width, r.height, new Float32Array(r.data));

export const clamp = (v: number, lo = 0, hi = 1): number =>
  v < lo ? lo : v > hi ? hi : v;
export const mix = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
export const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a || 1));
  return t * t * (3 - 2 * t);
};

export type Rgb = readonly [number, number, number];

/** Reads one pixel, clamped to the edge. */
export function at(r: MarketingRaster, x: number, y: number): Rgb {
  const cx = clamp(Math.round(x), 0, r.width - 1);
  const cy = clamp(Math.round(y), 0, r.height - 1);
  const i = (cy * r.width + cx) * 4;
  return [r.data[i] ?? 0, r.data[i + 1] ?? 0, r.data[i + 2] ?? 0];
}

/** Bilinear read at a fractional position. */
export function sample(r: MarketingRaster, x: number, y: number): Rgb {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const a = at(r, x0, y0), b = at(r, x0 + 1, y0);
  const c = at(r, x0, y0 + 1), d = at(r, x0 + 1, y0 + 1);
  const ch = (k: 0 | 1 | 2): number => mix(mix(a[k], b[k], fx),
    mix(c[k], d[k], fx), fy);
  return [ch(0), ch(1), ch(2)];
}

export const luma = (c: Rgb): number =>
  0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** One luminance value per pixel. */
export function lumaMap(r: MarketingRaster): Float32Array {
  const out = new Float32Array(r.width * r.height);
  for (let i = 0; i < out.length; i++) {
    out[i] = luma([r.data[i * 4] ?? 0, r.data[i * 4 + 1] ?? 0,
      r.data[i * 4 + 2] ?? 0]);
  }
  return out;
}

/** Separable box blur of a plane, `rad` pixels each side, two passes. */
export function blurPlane(src: Float32Array, w: number, h: number,
  rad: number): Float32Array {
  const n = Math.round(rad);
  if (n < 1) return new Float32Array(src);
  let cur: Float32Array = new Float32Array(src);
  for (let pass = 0; pass < 2; pass++) {
    cur = boxAxis(cur, w, h, n, true);
    cur = boxAxis(cur, w, h, n, false);
  }
  return cur;
}

function boxAxis(src: Float32Array, w: number, h: number, n: number,
  horiz: boolean): Float32Array {
  const out = new Float32Array(src.length);
  const len = horiz ? w : h, lines = horiz ? h : w;
  const idx = (l: number, i: number): number =>
    horiz ? l * w + i : i * w + l;
  for (let l = 0; l < lines; l++) {
    let sum = 0;
    for (let i = -n; i <= n; i++) {
      sum += src[idx(l, clamp(i, 0, len - 1))] ?? 0;
    }
    for (let i = 0; i < len; i++) {
      out[idx(l, i)] = sum / (2 * n + 1);
      sum += (src[idx(l, clamp(i + n + 1, 0, len - 1))] ?? 0)
        - (src[idx(l, clamp(i - n, 0, len - 1))] ?? 0);
    }
  }
  return out;
}

/** Sobel gradient of a plane: gx, gy and magnitude. */
export function sobel(p: Float32Array, w: number, h: number):
  { gx: Float32Array; gy: Float32Array; mag: Float32Array } {
  const gx = new Float32Array(p.length), gy = new Float32Array(p.length);
  const mag = new Float32Array(p.length);
  const v = (x: number, y: number): number =>
    p[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)] ?? 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      gx[i] = v(x + 1, y - 1) + 2 * v(x + 1, y) + v(x + 1, y + 1)
        - v(x - 1, y - 1) - 2 * v(x - 1, y) - v(x - 1, y + 1);
      gy[i] = v(x - 1, y + 1) + 2 * v(x, y + 1) + v(x + 1, y + 1)
        - v(x - 1, y - 1) - 2 * v(x, y - 1) - v(x + 1, y - 1);
      mag[i] = Math.hypot(gx[i] ?? 0, gy[i] ?? 0);
    }
  }
  return { gx, gy, mag };
}

/** Seeded random in 0..1 (mulberry32). */
export function rng(seed: number): () => number {
  let s = Math.floor(seed) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash noise of an integer pair, 0..1. */
export function hash2(x: number, y: number, seed = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)
    ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise, 0..1. */
export function noise2(x: number, y: number, seed = 0): number {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(hash2(x0, y0, seed), hash2(x0 + 1, y0, seed), u),
    mix(hash2(x0, y0 + 1, seed), hash2(x0 + 1, y0 + 1, seed), u), v);
}

/** Contrast (-1..1 pivot at 0.5) and brightness (-1..1) on a colour. */
export function tone(c: Rgb, contrast: number, brightness: number): Rgb {
  const k = contrast >= 0 ? 1 + contrast : 1 / (1 - contrast);
  const f = (v: number): number => clamp((v - 0.5) * k + 0.5 + brightness);
  return [f(c[0]), f(c[1]), f(c[2])];
}

/** Writes a colour into a raster pixel (alpha 1). */
export function put(r: MarketingRaster, x: number, y: number, c: Rgb):
  void {
  if (x < 0 || y < 0 || x >= r.width || y >= r.height) return;
  const i = (y * r.width + x) * 4;
  r.data[i] = c[0]; r.data[i + 1] = c[1]; r.data[i + 2] = c[2];
  r.data[i + 3] = 1;
}

/** Hex "#rrggbb" to a colour. */
export function hex(s: string): Rgb {
  const n = Number.parseInt(s.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255,
    (n & 255) / 255];
}

/** Area-average resize to a new size, used for cells and exports. */
export function resize(r: MarketingRaster, w: number, h: number):
  MarketingRaster {
  const out = marketingRaster(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = areaMean(r, x * r.width / w, y * r.height / h,
        (x + 1) * r.width / w, (y + 1) * r.height / h);
      put(out, x, y, c);
    }
  }
  return out;
}

/** Mean colour of a box, 4 samples a side at most. */
export function areaMean(r: MarketingRaster, x0: number, y0: number,
  x1: number, y1: number): Rgb {
  const nx = Math.max(1, Math.min(4, Math.round(x1 - x0)));
  const ny = Math.max(1, Math.min(4, Math.round(y1 - y0)));
  let a = 0, b = 0, c = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const p = at(r, x0 + (i + 0.5) * (x1 - x0) / nx,
        y0 + (j + 0.5) * (y1 - y0) / ny);
      a += p[0]; b += p[1]; c += p[2];
    }
  }
  const n = nx * ny;
  return [a / n, b / n, c / n];
}

/** Stretches the picture so its 2nd to 98th luminance percentiles fill
 * 0..1 (one gain for all channels), then lifts shadows a little. */
export function marketingAutoLevel(r: MarketingRaster, lift = 0.12):
  MarketingRaster {
  const lum = lumaMap(r);
  const hist = new Uint32Array(256);
  for (const v of lum) {
    const b = Math.min(255, Math.floor(v * 255));
    hist[b] = (hist[b] ?? 0) + 1;
  }
  const at = (q: number): number => {
    let s = 0;
    for (let i = 0; i < 256; i++) {
      s += hist[i] ?? 0;
      if (s >= q * lum.length) return i / 255;
    }
    return 1;
  };
  const lo = at(0.02), hi = Math.max(lo + 0.1, at(0.98));
  const out = marketingClone(r);
  for (let i = 0; i < lum.length; i++) {
    for (let k = 0; k < 3; k++) {
      const v = clamp(((r.data[i * 4 + k] ?? 0) - lo) / (hi - lo));
      out.data[i * 4 + k] = v ** (1 - lift);
    }
  }
  return out;
}

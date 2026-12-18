// Finishing passes shared by the engines: glow, scanlines, grain,
// vignette, hue, and a per-pixel map helper.
import {
  blurPlane, clamp, hash2, type MarketingRaster, marketingClone, mix,
  type Rgb,
} from './raster';

/** Calls `f` for every pixel and stores its colour. */
export function mapPixels(src: MarketingRaster,
  f: (x: number, y: number, c: Rgb) => Rgb): MarketingRaster {
  const out = marketingClone(src);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      const c = f(x, y, [src.data[i] ?? 0, src.data[i + 1] ?? 0,
        src.data[i + 2] ?? 0]);
      out.data[i] = c[0]; out.data[i + 1] = c[1]; out.data[i + 2] = c[2];
      out.data[i + 3] = 1;
    }
  }
  return out;
}

/** Adds a blurred copy of the picture (bloom) by `amount`. */
export function glow(r: MarketingRaster, rad: number, amount: number):
  MarketingRaster {
  if (rad < 1 || amount <= 0) return r;
  const n = r.width * r.height;
  const planes = [0, 1, 2].map((k) => {
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) p[i] = r.data[i * 4 + k] ?? 0;
    return blurPlane(p, r.width, r.height, rad);
  });
  const out = marketingClone(r);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      out.data[i * 4 + k] = clamp((r.data[i * 4 + k] ?? 0)
        + (planes[k]?.[i] ?? 0) * amount);
    }
  }
  return out;
}

/** Darkens every `step`-th row by `depth`. */
export function scanlines(r: MarketingRaster, depth: number, step = 3):
  MarketingRaster {
  if (depth <= 0) return r;
  return mapPixels(r, (_x, y, c) => {
    const k = y % step === 0 ? 1 - depth * 0.6 : 1;
    return [c[0] * k, c[1] * k, c[2] * k];
  });
}

/** Film or paper grain of the given strength, seeded. */
export function grain(r: MarketingRaster, amount: number, seed = 1,
  size = 1): MarketingRaster {
  if (amount <= 0) return r;
  return mapPixels(r, (x, y, c) => {
    const n = (hash2(Math.floor(x / size), Math.floor(y / size), seed)
      - 0.5) * amount * 0.5;
    return [clamp(c[0] + n), clamp(c[1] + n), clamp(c[2] + n)];
  });
}

/** Darkens toward the edges by `amount` (0..1). */
export function vignette(r: MarketingRaster, amount: number):
  MarketingRaster {
  if (amount <= 0) return r;
  const cx = r.width / 2, cy = r.height / 2;
  return mapPixels(r, (x, y, c) => {
    const d = Math.hypot((x - cx) / cx, (y - cy) / cy) / Math.SQRT2;
    const k = 1 - amount * d * d;
    return [c[0] * k, c[1] * k, c[2] * k];
  });
}

/** A colour of hue h (0..1) at full saturation and value. */
export function hue(h: number, s = 1, v = 1): Rgb {
  const k = (n: number): number => {
    const p = ((n + h * 6) % 6 + 6) % 6;
    return v - v * s * Math.max(0, Math.min(p, 4 - p, 1));
  };
  return [k(5), k(3), k(1)];
}

export const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb =>
  [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Saturation change: 1 keeps, 0 is grey. */
export function saturate(c: Rgb, s: number): Rgb {
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return [clamp(l + (c[0] - l) * s), clamp(l + (c[1] - l) * s),
    clamp(l + (c[2] - l) * s)];
}

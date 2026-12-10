// A picture in memory: 8-bit RGBA, row by row. Everything in this
// folder works on this type, so no image library is needed.
export type Raster = { w: number; h: number; data: Uint8ClampedArray };

export function makeRaster(w: number, h: number): Raster {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1) {
    throw new Error(`bad size ${w}x${h}`);
  }
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

/** Wraps around the edges, so a tile reads as if repeated. */
export function wrapIndex(r: Raster, x: number, y: number): number {
  const xx = ((x % r.w) + r.w) % r.w;
  const yy = ((y % r.h) + r.h) % r.h;
  return (yy * r.w + xx) * 4;
}

/** Brightness 0..1 of one pixel (Rec. 709 weights). */
export function luma(r: Raster, x: number, y: number): number {
  const i = wrapIndex(r, x, y);
  const d = r.data;
  return (0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!) / 255;
}

/** Grey picture from 0..1 values, row by row. */
export function fromGrey(w: number, h: number, v: Float32Array): Raster {
  const r = makeRaster(w, h);
  for (let i = 0; i < w * h; i++) {
    const g = Math.round(Math.min(1, Math.max(0, v[i]!)) * 255);
    r.data[i * 4] = g; r.data[i * 4 + 1] = g; r.data[i * 4 + 2] = g;
    r.data[i * 4 + 3] = 255;
  }
  return r;
}

/** Bilinear resize, with wrap-around so a tile stays a tile. */
export function resize(r: Raster, w: number, h: number): Raster {
  const o = makeRaster(w, h);
  for (let y = 0; y < h; y++) {
    const fy = ((y + 0.5) * r.h) / h - 0.5;
    const y0 = Math.floor(fy), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = ((x + 0.5) * r.w) / w - 0.5;
      const x0 = Math.floor(fx), tx = fx - x0;
      const a = wrapIndex(r, x0, y0), b = wrapIndex(r, x0 + 1, y0);
      const c = wrapIndex(r, x0, y0 + 1), d = wrapIndex(r, x0 + 1, y0 + 1);
      const j = (y * w + x) * 4;
      for (let k = 0; k < 4; k++) {
        const top = r.data[a + k]! * (1 - tx) + r.data[b + k]! * tx;
        const bot = r.data[c + k]! * (1 - tx) + r.data[d + k]! * tx;
        o.data[j + k] = top * (1 - ty) + bot * ty;
      }
    }
  }
  return o;
}

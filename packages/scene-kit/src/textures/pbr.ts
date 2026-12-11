// Material maps worked out from a colour picture: height, normal,
// roughness and ambient occlusion. All wrap around, so a tile stays a
// tile. These are estimates from brightness, not measured surfaces.
import { fromGrey, luma, makeRaster, type Raster } from "./raster";

export type PbrOptions = {
  /** How steep the normal map is; 1 is gentle, 6 is rough stone. */
  strength?: number;
  /** Blur radius in pixels applied to the height first. */
  blur?: number;
  /** Roughness range [shiny, dull] the picture is mapped into. */
  roughness?: [number, number];
};

export type PbrSet = {
  albedo: Raster; height: Raster; normal: Raster;
  roughness: Raster; ao: Raster;
};

function heightField(r: Raster, blur: number): Float32Array {
  const v = new Float32Array(r.w * r.h);
  for (let y = 0; y < r.h; y++) {
    for (let x = 0; x < r.w; x++) v[y * r.w + x] = luma(r, x, y);
  }
  return blur > 0 ? boxBlur(v, r.w, r.h, blur) : v;
}

/** Box blur that wraps; two passes, so it costs the same at any radius. */
export function boxBlur(v: Float32Array, w: number, h: number, rad: number):
Float32Array {
  const pass = (src: Float32Array, horizontal: boolean) => {
    const out = new Float32Array(src.length);
    const n = horizontal ? w : h, m = horizontal ? h : w;
    for (let j = 0; j < m; j++) {
      const at = (i: number) => {
        const k = ((i % n) + n) % n;
        return horizontal ? j * w + k : k * w + j;
      };
      let s = 0;
      for (let i = -rad; i <= rad; i++) s += src[at(i)]!;
      for (let i = 0; i < n; i++) {
        out[at(i)] = s / (2 * rad + 1);
        s += src[at(i + rad + 1)]! - src[at(i - rad)]!;
      }
    }
    return out;
  };
  return pass(pass(v, true), false);
}

function stretch(v: Float32Array): Float32Array {
  let lo = Infinity, hi = -Infinity;
  for (const x of v) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  const span = hi - lo || 1;
  return v.map((x) => (x - lo) / span);
}

function normalFrom(v: Float32Array, w: number, h: number, k: number):
Raster {
  const o = makeRaster(w, h);
  const at = (x: number, y: number) =>
    v[((y + h) % h) * w + ((x + w) % w)]!;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)
        - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1)) * k;
      const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)
        - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1)) * k;
      const len = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      // OpenGL convention: +Y up, so a rise to the south tilts south.
      o.data[i] = (-dx / len * 0.5 + 0.5) * 255;
      o.data[i + 1] = (dy / len * 0.5 + 0.5) * 255;
      o.data[i + 2] = (1 / len * 0.5 + 0.5) * 255;
      o.data[i + 3] = 255;
    }
  }
  return o;
}

export function pbrFromAlbedo(albedo: Raster, o: PbrOptions = {}): PbrSet {
  const { w, h } = albedo;
  const blur = o.blur ?? Math.max(1, Math.round(w / 256));
  const [shiny, dull] = o.roughness ?? [0.35, 0.95];
  const raw = heightField(albedo, blur);
  const height = stretch(raw);
  const soft = boxBlur(height, w, h, Math.max(2, blur * 6));
  const rough = height.map((x) => dull - (dull - shiny) * x);
  const ao = height.map((x, i) =>
    Math.min(1, Math.max(0, 1 - (soft[i]! - x) * 2.5 - 0.0)));
  return {
    albedo, height: fromGrey(w, h, height),
    normal: normalFrom(height, w, h, (o.strength ?? 3) * 2),
    roughness: fromGrey(w, h, rough), ao: fromGrey(w, h, ao),
  };
}

// 2D lighting on a flat layer: no depth map. The layer's own luma (or
// its cut-out's alpha) is read as relief, softened, and lit the same
// way as a photo, shadows included. Transparent pixels stay clear.
import { newRaster } from "./field";
import { renderScene } from "./scene";
import type {
  DepthMap, Light, MarketingRaster, Settings,
} from "./types";

export interface FlatOptions extends Settings {
  /** Softening of the relief, in pixels. */
  blur?: number;
  heightFrom?: "luma" | "alpha";
}

function reliefOf(layer: MarketingRaster, from: "luma" | "alpha"):
Float32Array {
  const out = new Float32Array(layer.width * layer.height);
  for (let i = 0; i < out.length; i++) {
    const r = layer.data[i * 4]!, g = layer.data[i * 4 + 1]!;
    const b = layer.data[i * 4 + 2]!, a = layer.data[i * 4 + 3]!;
    out[i] = from === "alpha" ? a
      : (r * 0.2126 + g * 0.7152 + b * 0.0722) * a;
  }
  return out;
}

function boxBlur(src: Float32Array, w: number, h: number, r: number):
Float32Array {
  if (r < 1) return src;
  const pass = (a: Float32Array, horiz: boolean): Float32Array => {
    const o = new Float32Array(a.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let t = -r; t <= r; t++) {
          const xx = horiz ? Math.min(w - 1, Math.max(0, x + t)) : x;
          const yy = horiz ? y : Math.min(h - 1, Math.max(0, y + t));
          s += a[yy * w + xx]!;
        }
        o[y * w + x] = s / (2 * r + 1);
      }
    return o;
  };
  return pass(pass(src, true), false);
}

/** The flat layer lit by the lights. */
export function lightFlatLayer(layer: MarketingRaster,
  lights: readonly Light[], o: FlatOptions = {}): MarketingRaster {
  const { blur = 1, heightFrom = "luma", ...settings } = o;
  const depth: DepthMap = { width: layer.width, height: layer.height,
    data: boxBlur(reliefOf(layer, heightFrom), layer.width, layer.height,
      Math.round(blur)) };
  const lit = renderScene(layer, depth, { ...settings, lights });
  const out = newRaster(layer.width, layer.height,
    new Float32Array(lit.data));
  for (let i = 3; i < out.data.length; i += 4)
    if (layer.data[i] === 0) out.data[i - 3] = out.data[i - 2] =
      out.data[i - 1] = 0;
  return out;
}

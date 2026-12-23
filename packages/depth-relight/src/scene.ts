// The whole effect on the CPU: parallax, then relief light and shadow.
// This is the reference the WebGL2 shader is held to.
import { clamp, colourAt, newRaster } from "./field";
import { parallaxUv } from "./parallax";
import { lightAt, normalAt, resolve } from "./shade";
import type {
  DepthMap, MarketingRaster, SceneOptions, Uv,
} from "./types";

/** Lights a photo by its depth map, moved by the pointer. The depth
 * map must have the photo's pixel size (estimateDepth fits it). */
export function renderScene(image: MarketingRaster, d: DepthMap,
  o: SceneOptions): MarketingRaster {
  const k = resolve(o), pointer = o.pointer ?? { x: 0, y: 0 };
  const out = newRaster(image.width, image.height);
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      const uv: Uv = [(x + 0.5) / image.width, (y + 0.5) / image.height];
      const at = parallaxUv(d, uv, pointer, k);
      const c = colourAt(image, at[0], at[1]);
      const n = normalAt(d, at, k);
      const sum = [k.ambient, k.ambient, k.ambient];
      for (const l of o.lights) {
        const a = lightAt(d, at, n, l, k);
        sum[0]! += a[0]; sum[1]! += a[1]; sum[2]! += a[2];
      }
      out.data.set([clamp(c[0]! * sum[0]!), clamp(c[1]! * sum[1]!),
        clamp(c[2]! * sum[2]!), c[3]!], (y * image.width + x) * 4);
    }
  return out;
}

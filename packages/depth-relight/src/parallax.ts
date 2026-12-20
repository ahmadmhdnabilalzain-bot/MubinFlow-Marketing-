// Parallax by pointer: each pixel is read from where the pointer's
// push, scaled by how near it is, says it came from. Three passes of a
// fixed point settle the lookup on the depth under the shifted spot.
import { clamp, colourAt, depthAt, newRaster } from "./field";
import { resolve } from "./shade";
import type {
  DepthMap, MarketingRaster, Pointer, Settings, Uv,
} from "./types";

export const LAYERS = 16;

/** Where in the photo a screen position reads from under the pointer.
 * The pointer pushes a layer by its height above the focus plane; the
 * layers are walked from near to far and the first one the relief
 * reaches wins, with the last two blended for a smooth edge. */
export function parallaxUv(d: DepthMap, uv: Uv, pointer: Pointer,
  s: Settings): Uv {
  const k = resolve(s);
  const px = clamp(pointer.x, -1, 1), py = clamp(pointer.y, -1, 1);
  const at = (layer: number): Uv => [
    uv[0] - px * k.strength * (layer - k.focus),
    uv[1] - py * k.strength * (layer - k.focus)];
  let prev = 1, gap = 0;
  for (let i = 0; i < LAYERS; i++) {
    const layer = 1 - i / (LAYERS - 1), p = at(layer);
    const over = depthAt(d, p[0], p[1]) - layer;
    if (over >= 0) {
      if (i === 0) return p;
      return at(prev + (layer - prev) * gap / (gap + over));
    }
    prev = layer; gap = -over;
  }
  return at(0);
}

/** The photo as it looks with the pointer at that position. */
export function renderParallax(image: MarketingRaster, d: DepthMap,
  pointer: Pointer, s: Settings): MarketingRaster {
  const out = newRaster(image.width, image.height);
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      const at = parallaxUv(d, [(x + 0.5) / image.width,
        (y + 0.5) / image.height], pointer, s);
      out.data.set(colourAt(image, at[0], at[1]), (y * image.width + x) * 4);
    }
  return out;
}

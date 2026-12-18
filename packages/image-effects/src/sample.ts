// A code-drawn test picture (dusk portrait against a warm wall and a
// window of sky) so effects can be run and tested with no files.
import {
  clamp, hash2, type MarketingRaster, marketingRaster, mix, noise2, put,
  type Rgb, smooth,
} from './raster';

/** A 3/4 head-and-shoulders figure lit from the left. */
export function marketingSampleScene(width = 320, height = 420):
  MarketingRaster {
  const r = marketingRaster(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      put(r, x, y, pixel(x / width, y / height));
    }
  }
  return r;
}

function pixel(u: number, v: number): Rgb {
  const wall = mix(0.9, 0.45, v) + (noise2(u * 9, v * 9, 4) - 0.5) * 0.08;
  let c: Rgb = [wall * 0.95, wall * 0.5, wall * 0.3];
  if (u > 0.62 && v > 0.12 && v < 0.5) {
    const s = (v - 0.12) / 0.38;
    c = [mix(0.35, 0.95, s), mix(0.6, 0.55, s), mix(0.85, 0.35, s)];
  }
  const head = Math.hypot((u - 0.42) / 0.19, (v - 0.36) / 0.24);
  const body = Math.hypot((u - 0.45) / 0.46, (v - 1.02) / 0.46);
  if (body < 1) {
    const k = 0.12 + 0.1 * noise2(u * 14, v * 14, 2);
    c = [k, k * 0.9, k * 0.85];
  }
  if (head < 1) {
    const lit = clamp(0.55 + (0.42 - u) * 1.8 + (0.35 - v) * 0.5);
    const skin = mix(0.18, 0.95, smooth(0, 1, lit));
    c = [skin * 0.92, skin * 0.64, skin * 0.5];
    if (Math.hypot((u - 0.37) / 0.05, (v - 0.33) / 0.016) < 1) {
      c = [0.12, 0.07, 0.06];
    }
    if (head > 0.93) c = [c[0] * 1.2, c[1] * 1.05, c[2] * 0.9];
  }
  const hair = Math.hypot((u - 0.42) / 0.2, (v - 0.27) / 0.17);
  if (hair < 1 && v < 0.3) {
    const k = 0.06 + 0.1 * hash2(Math.floor(u * 160), Math.floor(v * 160));
    c = [k, k * 0.9, k * 0.8];
  }
  return [clamp(c[0]), clamp(c[1]), clamp(c[2])];
}

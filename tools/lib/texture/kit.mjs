// Small helpers the recipes share.
import { oklch, PALETTE, mix3, scale3 } from './colour.mjs';
export { oklch, PALETTE, mix3, scale3 };
export { clamp, mix, sstep, hash2, vnoise, fbm, ridged, worley }
  from './noise.mjs';

// Write a linear colour (scaled by k) into the sample.
export function paint(o, rgb, k = 1) {
  o.r = rgb[0] * k;
  o.g = rgb[1] * k;
  o.b = rgb[2] * k;
}

// A material: id, name, family, bump (relief in tile widths), tileM
// (the real size of one tile in metres), blurb, init(seed) -> sampler.
export function material(spec) {
  return { tileM: 1, bump: 0.02, ...spec };
}

export const TAU = Math.PI * 2;

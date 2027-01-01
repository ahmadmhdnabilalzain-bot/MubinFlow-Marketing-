// A tiny keyframe timeline. No GSAP: progress p in 0..1 in, values out.
import { MathUtils } from 'three';

export const smooth = (a, b, x) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

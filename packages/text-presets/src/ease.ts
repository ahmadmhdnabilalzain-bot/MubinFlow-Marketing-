// The same curves the motion-html runtime draws, so a sampled state
// here equals what the rendered clip shows at that moment.
import type { Ease } from "./types";

const CURVES: Record<Ease, (p: number) => number> = {
  linear: (p) => p,
  out: (p) => 1 - Math.pow(1 - p, 4),
  inOut: (p) => (p < 0.5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2),
  expo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  spring: (p) => (p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(11 * p)),
  smooth: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - Math.pow(-2 * p + 2, 3) / 2),
  back: (p) => 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2,
};

export function ease(name: Ease, p: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return CURVES[name](p);
}

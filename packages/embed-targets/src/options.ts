import { CLASSES } from '../../../tools/lib/frame-rate.mjs';
import type { EmbedOptions } from "./types";

export const DEFAULT_OPTIONS: EmbedOptions = { scale: 1, dpi: 1.5,
  fps: CLASSES.animation.interface!,
  lazyLoad: true, production: true };

const RANGE: Record<"scale" | "dpi" | "fps", [number, number]> = {
  scale: [0.25, 2], dpi: [1, 3], 
  fps: [CLASSES.animation.min, CLASSES.animation.max] };

/** Fills the gaps with defaults; an out-of-range number is an error,
 * not a quiet clamp, so a typo shows at build time. */
export function normaliseOptions(o: Partial<EmbedOptions> = {}):
  EmbedOptions {
  const out = { ...DEFAULT_OPTIONS };
  for (const k of ["scale", "dpi", "fps"] as const) {
    const v = o[k];
    if (v === undefined) continue;
    const [lo, hi] = RANGE[k];
    if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) {
      throw new RangeError(`${k} must be a number from ${lo} to ${hi}`);
    }
    out[k] = v;
  }
  for (const k of ["lazyLoad", "production"] as const) {
    const v = o[k];
    if (v === undefined) continue;
    if (typeof v !== "boolean") throw new TypeError(`${k} must be a boolean`);
    out[k] = v;
  }
  return out;
}

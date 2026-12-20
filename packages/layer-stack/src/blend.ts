// Blend modes: the W3C compositing formulas, once as plain code (the
// reference the tests and the still fallback follow) and once as GLSL.
import { BLEND_MODES, type BlendMode } from "./types";
import type { Rgba } from "./colour";

export const blendIndex = (m: BlendMode): number => BLEND_MODES.indexOf(m);

const hardLight = (b: number, s: number): number =>
  s <= 0.5 ? b * 2 * s : b + (2 * s - 1) - b * (2 * s - 1);

function softLight(b: number, s: number): number {
  const d = b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b);
  return s <= 0.5 ? b - (1 - 2 * s) * b * (1 - b)
    : b + (2 * s - 1) * (d - b);
}

/** One channel: backdrop b, source s, both 0 to 1. */
export function blendChannel(m: BlendMode, b: number, s: number): number {
  switch (m) {
    case "normal": return s;
    case "multiply": return b * s;
    case "screen": return b + s - b * s;
    case "overlay": return hardLight(s, b);
    case "darken": return Math.min(b, s);
    case "lighten": return Math.max(b, s);
    case "color-dodge": return b === 0 ? 0 : s >= 1 ? 1
      : Math.min(1, b / (1 - s));
    case "color-burn": return b >= 1 ? 1 : s <= 0 ? 0
      : 1 - Math.min(1, (1 - b) / s);
    case "hard-light": return hardLight(b, s);
    case "soft-light": return softLight(b, s);
    case "difference": return Math.abs(b - s);
    case "exclusion": return b + s - 2 * b * s;
    case "add": return Math.min(1, b + s);
  }
}

/** Lays `top` (straight alpha, times `opacity`) over `base`. */
export function composite(m: BlendMode, base: Rgba, top: Rgba,
  opacity = 1): Rgba {
  const as = top[3] * opacity, ab = base[3];
  const ar = as + ab * (1 - as);
  if (ar <= 0) return [0, 0, 0, 0];
  const ch = (i: 0 | 1 | 2) => ((1 - as) * ab * base[i]
    + as * (1 - ab) * top[i]
    + as * ab * blendChannel(m, base[i], top[i])) / ar;
  return [ch(0), ch(1), ch(2), ar];
}

export const BLEND_GLSL = `
float hl(float b, float s) {
  return s <= .5 ? b * 2. * s : b + (2. * s - 1.) - b * (2. * s - 1.);
}
float sl(float b, float s) {
  float d = b <= .25 ? ((16. * b - 12.) * b + 4.) * b : sqrt(b);
  return s <= .5 ? b - (1. - 2. * s) * b * (1. - b)
    : b + (2. * s - 1.) * (d - b);
}
float bl(int m, float b, float s) {
  if (m == 0) return s;
  if (m == 1) return b * s;
  if (m == 2) return b + s - b * s;
  if (m == 3) return hl(s, b);
  if (m == 4) return min(b, s);
  if (m == 5) return max(b, s);
  if (m == 6) return b == 0. ? 0. : s >= 1. ? 1. : min(1., b / (1. - s));
  if (m == 7) return b >= 1. ? 1. : s <= 0. ? 0.
    : 1. - min(1., (1. - b) / s);
  if (m == 8) return hl(b, s);
  if (m == 9) return sl(b, s);
  if (m == 10) return abs(b - s);
  if (m == 11) return b + s - 2. * b * s;
  return min(1., b + s);
}
vec4 comp(vec4 B, vec4 S, int m, float op) {
  float as = S.a * op;
  float ar = as + B.a * (1. - as);
  if (ar <= 0.) return vec4(0.);
  vec3 x = vec3(bl(m, B.r, S.r), bl(m, B.g, S.g), bl(m, B.b, S.b));
  vec3 c = ((1. - as) * B.a * B.rgb + as * (1. - B.a) * S.rgb
    + as * B.a * x) / ar;
  return vec4(c, ar);
}
`;

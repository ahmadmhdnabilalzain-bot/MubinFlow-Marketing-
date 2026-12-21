// Bloom and halation: bright parts of the layer spill light around
// themselves. One pass each: the glow is gathered with taps spread by
// the gaussian they stand for, then screened onto the untouched layer
// (a pass chain would lose the layer it has to add to).
import { f, HELPERS, type Spec } from "./common";
import type { ParamDef } from "@payroll/marketing-layer-stack";

export const GLOW_TAPS = 96;
const KNEE = 3;

/** Gathers the bright part of the layer: g is premultiplied. */
const GATHER = HELPERS + `
vec4 gather(vec2 uv, float radius, float thr) {
  float j = ign(uv * u_res) * 6.2831853;
  vec4 g = vec4(0.);
  for (int i = 0; i < ${GLOW_TAPS}; i++) {
    float u = (float(i) + .5) / ${GLOW_TAPS}.;
    float r = radius * sqrt(-log(1. - u * (1. - exp(-${KNEE}.))) / ${KNEE}.);
    float a = float(i) * 2.399963 + j;
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float k = clamp((luma(t.rgb) - thr) / max(1. - thr, .05), 0., 1.);
    g += vec4(t.rgb * t.a, t.a) * k;
  }
  return g / ${GLOW_TAPS}.;
}
vec4 screenOn(vec4 c, vec4 g) {
  vec4 p = vec4(c.rgb * c.a, c.a);
  return unpm(1. - (1. - p) * (1. - clamp(g, 0., 1.)));
}
`;

const common: ParamDef[] = [f("threshold", .7, 0, 1),
  f("intensity", 2, 0, 10)];

const bloom: Spec = {
  cost: { passes: 1, taps: GLOW_TAPS + 1 },
  effect: { id: "bloom", label: "Bloom",
    params: [f("radius", 24, 1, 128), ...common],
    glsl: GATHER + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  return screenOn(c, gather(uv, u_radius, u_threshold) * u_intensity);
}` },
};

const halation: Spec = {
  cost: { passes: 1, taps: GLOW_TAPS + 1 },
  effect: { id: "halation", label: "Halation",
    params: [f("radius", 40, 1, 128),
      { key: "tint", kind: "colour", default: "#ff4a1a" },
      f("threshold", .72, 0, 1), f("intensity", 2.5, 0, 10)],
    glsl: GATHER + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_intensity < .001) return c;
  vec4 g = gather(uv, u_radius, u_threshold);
  float e = luma(g.rgb) * u_intensity;
  return screenOn(c, vec4(u_tint * e, g.a * u_intensity));
}` },
};

export const GLOWS: Spec[] = [bloom, halation];

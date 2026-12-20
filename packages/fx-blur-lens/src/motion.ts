// The two blurs that smear around or toward a point: a spin (radial)
// blur and a zoom blur. The number of reads follows the length of the
// smear at each pixel, so the centre stays sharp and cheap.
import { f, v2, HELPERS, type Spec } from "./common";

export const MOTION_MAX = 64;

const radial: Spec = {
  cost: { passes: 1, taps: MOTION_MAX },
  effect: { id: "radial-blur", label: "Radial (spin) blur",
    params: [f("angle", 14, 0, 90), v2("centre", .5, .5)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  float arc = radians(u_angle);
  int n = int(clamp(length(q) * arc / 2.5, 1., ${MOTION_MAX}.));
  if (u_angle < .01 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${MOTION_MAX}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n) - .5;
    s += pm((o + rot2(q, t * arc)) / u_res);
  }
  return unpm(s / float(n));
}` },
};

const zoom: Spec = {
  cost: { passes: 1, taps: MOTION_MAX },
  effect: { id: "zoom-blur", label: "Zoom blur",
    params: [f("strength", .25, 0, 1), v2("centre", .5, .5)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  int n = int(clamp(length(q) * u_strength / 2.5, 1., ${MOTION_MAX}.));
  if (u_strength < .001 || n < 2) return c;
  float j = ign(uv * u_res);
  vec4 s = vec4(0.);
  for (int i = 0; i < ${MOTION_MAX}; i++) {
    if (i >= n) break;
    float t = (float(i) + j) / float(n);
    s += pm((o + q * (1. - u_strength * t)) / u_res);
  }
  return unpm(s / float(n));
}` },
};

export const MOTION: Spec[] = [radial, zoom];

// Shared pieces: parameter shorthand and the GLSL helpers every effect
// uses. Colours inside an effect are handled premultiplied, so clear
// pixels never darken an edge.
import type { Effect, ParamDef } from "@payroll/marketing-layer-stack";

export const f = (key: string, d: number, min: number,
  max: number): ParamDef => ({ key, kind: "float", default: d, min, max });
export const v2 = (key: string, x: number, y: number): ParamDef =>
  ({ key, kind: "vec2", default: [x, y] });

/** What an effect costs per pixel, from the same constants its shader
 * is built with: passes, and texture reads over all of them. */
export type Cost = { passes: number; taps: number };
export type Spec = { effect: Effect; cost: Cost };

export const HELPERS = `
vec4 pm(vec2 p) { vec4 s = px(p); return vec4(s.rgb * s.a, s.a); }
vec4 unpm(vec4 s) {
  return s.a > .0001 ? vec4(clamp(s.rgb / s.a, 0., 1.), s.a) : vec4(0.);
}
float ign(vec2 f) {
  return fract(52.9829189 * fract(dot(f, vec2(.06711056, .00583715))));
}
float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec2 rot2(vec2 q, float a) {
  return vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
}
`;

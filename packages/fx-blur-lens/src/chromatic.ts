// Chromatic aberration: red and blue are read from either side of
// where green is, along a line out from a centre (or at a fixed
// angle), through nine steps so the fringe is smooth, not three ghosts.
import { f, v2, HELPERS, type Spec } from "./common";

export const FRINGE_STEPS = 9;

export const CHROMATIC: Spec = {
  cost: { passes: 1, taps: FRINGE_STEPS },
  effect: { id: "chromatic-aberration", label: "Chromatic aberration",
    params: [f("amount", 8, 0, 64), f("radial", 1, 0, 1),
      f("angle", 0, -180, 180), v2("centre", .5, .5)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_amount < .01) return c;
  vec2 o = clamp(u_centre, 0., 1.) * u_res;
  vec2 q = uv * u_res - o;
  vec2 fixd = vec2(cos(radians(u_angle)), sin(radians(u_angle)));
  vec2 off = mix(fixd, q / (.5 * length(u_res)), u_radial) * u_amount;
  vec3 s = vec3(0.), w = vec3(0.), al = vec3(0.);
  for (int i = 0; i < ${FRINGE_STEPS}; i++) {
    float t = float(i) / ${FRINGE_STEPS - 1}. * 2. - 1.;
    vec4 p = pm(uv + off * t / u_res);
    vec3 k = vec3(smoothstep(-.4, .9, t), exp(-3. * t * t),
      (1.-smoothstep(-.9,.4, t)));
    s += p.rgb * k; al += p.a * k; w += k;
  }
  s /= w; al /= w;
  float a = max(al.r, max(al.g, al.b));
  return a > .0001 ? vec4(clamp(s / a, 0., 1.), a) : vec4(0.);
}` },
};

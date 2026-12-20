// The four blurs that read the layer in rows, rings or a disc: a true
// gaussian, a cheap Kawase blur, a bokeh disc and a progressive
// (tilt-shift) blur. The radius is in canvas pixels.
import { f, HELPERS, type Spec } from "./common";

export const GAUSS_HALF = 16;
export const FAST_KERNEL = [0, 1, 2, 2, 3] as const;
export const BOKEH_TAPS = 96;
export const PROG_HALF = 12;

const gaussian: Spec = {
  cost: { passes: 2, taps: 2 * (2 * GAUSS_HALF + 1) },
  effect: { id: "gaussian-blur", label: "Gaussian blur", passes: 2,
    params: [f("radius", 12, 0, 48)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (u_radius / ${GAUSS_HALF}.) / u_res;
  float k = 3. / ${GAUSS_HALF}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${GAUSS_HALF}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + d * float(i)) + pm(uv - d * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}` },
};

const fast: Spec = {
  cost: { passes: FAST_KERNEL.length, taps: 4 * FAST_KERNEL.length },
  effect: { id: "fast-blur", label: "Fast blur", passes: FAST_KERNEL.length,
    params: [f("radius", 12, 0, 64)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float k[${FAST_KERNEL.length}] = float[${FAST_KERNEL.length}](${
    FAST_KERNEL.map((n) => `${n}.`).join(", ")});
  vec2 d = vec2((k[u_pass] + .5) * u_radius / 15.7) / u_res;
  return unpm((pm(uv + d) + pm(uv - d)
    + pm(uv + vec2(d.x, -d.y)) + pm(uv + vec2(-d.x, d.y))) * .25);
}` },
};

const bokeh: Spec = {
  cost: { passes: 1, taps: BOKEH_TAPS },
  effect: { id: "bokeh-blur", label: "Bokeh blur",
    params: [f("radius", 14, 0, 48), f("highlights", 3, 0, 8)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  if (u_radius < .01) return c;
  float j = ign(uv * u_res) * 6.2831853;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 0; i < ${BOKEH_TAPS}; i++) {
    float a = float(i) * 2.399963 + j;
    float r = u_radius * sqrt((float(i) + .5) / ${BOKEH_TAPS}.);
    vec4 t = px(uv + vec2(cos(a), sin(a)) * r / u_res);
    float w = 1. + u_highlights * pow(luma(t.rgb), 4.);
    s += vec4(t.rgb * t.a, t.a) * w;
    ws += w;
  }
  return unpm(s / ws);
}` },
};

const progressive: Spec = {
  cost: { passes: 2, taps: 2 * (2 * PROG_HALF + 1) },
  effect: { id: "progressive-blur", label: "Progressive blur", passes: 2,
    params: [f("radius", 24, 0, 48), f("position", .5, 0, 1),
      f("band", .12, 0, .5), f("falloff", .3, .02, 1),
      f("angle", 0, -90, 90)],
    glsl: HELPERS + `
vec4 fx(vec4 c, vec2 uv) {
  float a = radians(u_angle);
  vec2 q = (uv - .5) * u_res / u_res.y;
  float d = abs(dot(q, vec2(-sin(a), cos(a))) + (u_position - .5));
  float amt = u_radius * smoothstep(0., 1.,
    max(d - u_band, 0.) / u_falloff);
  if (amt < .01) return c;
  vec2 st = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * (amt / ${PROG_HALF}.) / u_res;
  float k = 3. / ${PROG_HALF}.;
  vec4 s = vec4(c.rgb * c.a, c.a);
  float ws = 1.;
  for (int i = 1; i <= ${PROG_HALF}; i++) {
    float w = exp(-.5 * float(i * i) * k * k);
    s += (pm(uv + st * float(i)) + pm(uv - st * float(i))) * w;
    ws += 2. * w;
  }
  return unpm(s / ws);
}` },
};

export const BLURS: Spec[] = [gaussian, fast, bokeh, progressive];


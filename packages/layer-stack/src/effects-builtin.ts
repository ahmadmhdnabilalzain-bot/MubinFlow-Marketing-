// Six small effects that ship with the stack. They prove the interface
// (one pass, a colour, two passes with u_pass); the fx units add the
// real families the same way.
import { registerEffect, type Effect } from "./effect";

const f = (key: string, d: number, min: number, max: number) =>
  ({ key, kind: "float", default: d, min, max }) as const;

const BUILTIN: Effect[] = [
  { id: "grayscale", label: "Grayscale", params: [f("amount", 1, 0, 1)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  float l = dot(c.rgb, vec3(.2126, .7152, .0722));
  return vec4(mix(c.rgb, vec3(l), u_amount), c.a);
}` },
  { id: "invert", label: "Invert", params: [f("amount", 1, 0, 1)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, 1. - c.rgb, u_amount), c.a);
}` },
  { id: "tint", label: "Tint",
    params: [{ key: "colour", kind: "colour", default: "#ff8800" },
      f("amount", 1, 0, 1)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  return vec4(mix(c.rgb, c.rgb * u_colour, u_amount), c.a);
}` },
  { id: "brightness-contrast", label: "Brightness and contrast",
    params: [f("brightness", 0, -1, 1), f("contrast", 1, 0, 4)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  vec3 v = (c.rgb - .5) * u_contrast + .5 + u_brightness;
  return vec4(clamp(v, 0., 1.), c.a);
}` },
  { id: "pixelate", label: "Pixelate", params: [f("size", 8, 1, 128)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  vec2 g = u_res / u_size;
  return px((floor(uv * g) + .5) / g);
}` },
  { id: "blur", label: "Blur (two passes)", passes: 2,
    params: [f("radius", 8, 0, 64)],
    glsl: `vec4 fx(vec4 c, vec2 uv) {
  vec2 d = (u_pass == 0 ? vec2(1., 0.) : vec2(0., 1.))
    * u_radius / u_res / 4.;
  vec4 s = vec4(c.rgb * c.a, c.a) * .227027;
  float w[4] = float[4](.1945946, .1216216, .054054, .016216);
  for (int i = 0; i < 4; i++) {
    vec4 a = px(uv + d * float(i + 1)), b = px(uv - d * float(i + 1));
    s += (vec4(a.rgb * a.a, a.a) + vec4(b.rgb * b.a, b.a)) * w[i];
  }
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}` },
];

let done = false;
/** Registers the built-ins once; the stack calls it on first use. */
export function ensureBuiltins(): void {
  if (done) return;
  done = true;
  for (const e of BUILTIN) registerEffect(e);
}

// The shader sources: one full-canvas triangle, and a fragment shader
// for each kind of pass (layer, effect, composite, present).
import { BLEND_GLSL } from "./blend";
import { uniformDecls, type Effect } from "./effect";

const HEAD = "#version 300 es\nprecision highp float;\n";

export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

/** Places one source (a texture or a flat colour) on the canvas. */
const PLACE = `
bool place(vec4 r, vec2 rot, vec2 p, out vec2 uv) {
  vec2 d = p - r.xy;
  vec2 q = vec2(d.x * rot.x + d.y * rot.y, -d.x * rot.y + d.y * rot.x);
  uv = q / r.zw + .5;
  return all(greaterThanEqual(uv, vec2(0.)))
    && all(lessThanEqual(uv, vec2(1.)));
}
vec4 look(sampler2D t, bool flat_, vec4 col, vec4 r, vec2 rot, vec2 p) {
  vec2 uv;
  if (!place(r, rot, p, uv)) return vec4(0.);
  return flat_ ? col : texture(t, uv);
}
`;

export const LAYER = HEAD + PLACE + `
uniform vec2 u_res;
uniform sampler2D u_src, u_mask;
uniform vec4 u_rect, u_mrect, u_colour, u_mcolour;
uniform vec2 u_rot, u_mrot;
uniform bool u_solid, u_msolid, u_hasMask, u_luma, u_invert;
out vec4 o;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec4 c = look(u_src, u_solid, u_colour, u_rect, u_rot, p);
  if (u_hasMask) {
    vec4 m = look(u_mask, u_msolid, u_mcolour, u_mrect, u_mrot, p);
    float v = u_luma ? dot(m.rgb, vec3(.2126, .7152, .0722)) * m.a : m.a;
    c.a *= u_invert ? 1. - v : v;
  }
  o = c;
}`;

/** The fragment shader of one effect. */
export function effectFragment(e: Effect): string {
  return HEAD + `
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform float u_time;
uniform int u_pass;
${uniformDecls(e)}
out vec4 o;
vec4 px(vec2 uv) { return texture(u_tex, uv); }
${e.glsl}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = fx(px(uv), uv);
}`;
}

export const COMPOSITE = HEAD + BLEND_GLSL + `
uniform sampler2D u_base, u_top;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_opacity;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  o = comp(texture(u_base, uv), texture(u_top, uv), u_mode, u_opacity);
}`;

export const PRESENT = HEAD + `
uniform sampler2D u_tex;
uniform vec2 u_res;
out vec4 o;
void main() { o = texture(u_tex, gl_FragCoord.xy / u_res); }`;

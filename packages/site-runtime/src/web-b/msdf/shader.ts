// The glyph shader: one instanced quad per glyph, coverage from the
// median of the three channels. `screenPxRange` is how many screen
// pixels the stored distance range spans, taken from the derivative of
// the texture coordinate, so the edge stays about one pixel wide at any
// size or tilt. The same two formulas are written in TypeScript so a
// test can hold the GLSL to them.
export const median = (r: number, g: number, b: number): number =>
  Math.max(Math.min(r, g), Math.min(Math.max(r, g), b));

/** Opacity for a sampled median `sd` (0..1) and the on-screen range. */
export function coverage(sd: number, screenPxRange: number): number {
  return Math.max(0, Math.min(1, screenPxRange * (sd - 0.5) + 0.5));
}

/** Screen pixels spanned by the atlas range, from texel footprint. */
export function screenRange(rangePx: number, atlasPxPerScreenPx: number):
  number {
  return Math.max(rangePx / atlasPxPerScreenPx, 1);
}

export const MSDF_VERT = `
attribute vec2 corner;
attribute vec4 iRect;
attribute vec4 iUv;
varying vec2 vUv;
void main() {
  vUv = iUv.xy + corner * iUv.zw;
  vec2 p = iRect.xy + corner * iRect.zw;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
}`;

export const MSDF_FRAG = `
precision highp float;
uniform sampler2D uMap;
uniform vec2 uAtlas;
uniform float uRange;
uniform vec3 uColour;
uniform float uOpacity;
varying vec2 vUv;
float median3(float r, float g, float b) {
  return max(min(r, g), min(max(r, g), b));
}
void main() {
  vec3 m = texture2D(uMap, vUv).rgb;
  float sd = median3(m.r, m.g, m.b);
  vec2 texPerScreen = fwidth(vUv) * uAtlas;
  float perScreen = max(texPerScreen.x, texPerScreen.y);
  float range = max(uRange / max(perScreen, 1e-5), 1.0);
  float a = clamp(range * (sd - 0.5) + 0.5, 0.0, 1.0);
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColour, a * uOpacity);
}`;

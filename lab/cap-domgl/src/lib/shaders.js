// One GLSL pair shared by the OGL and three.js adapters. No #version
// line: both libraries add it and map attribute/varying/texture2D.
export const vertex = /* glsl */ `
uniform float uVel, uHover, uTime;
uniform vec2 uMouse, uSize;
varying vec2 vUv;
varying float vRip;
void main() {
  vUv = uv;
  vec3 p = position;
  float y = uv.y - 0.5;
  // scroll warp: parabolic bend plus a small shear, in pixels
  p.x += y * uVel * 0.12;
  float bend = uVel * 160.0 * (1.0 - 4.0 * y * y);
  // hover ripple: damped ring travelling away from the pointer
  vec2 d = (uv - uMouse) * vec2(uSize.x / uSize.y, 1.0);
  float r = length(d);
  float ring = sin(r * 26.0 - uTime * 5.0) * exp(-r * 4.5);
  vRip = ring * uHover;
  float z = bend + vRip * 34.0;
  p.z = z; // mesh z scale is 1, so z is in pixels
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

export const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uSize, uImg;
uniform float uAlpha, uRadius;
varying vec2 vUv;
varying float vRip;
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  // object-fit: cover, so any plane shape (grid or full screen) fits
  float pa = uSize.x / uSize.y, ia = uImg.x / uImg.y;
  vec2 s = vec2(min(pa / ia, 1.0), min(ia / pa, 1.0));
  vec2 uv = (vUv - 0.5) * s + 0.5;
  uv += vRip * 0.05;
  vec4 c = texture2D(uTex, uv);
  float d = box((vUv - 0.5) * uSize, uSize * 0.5, uRadius);
  float a = (1.0 - smoothstep(-1.0, 1.0, d)) * uAlpha;
  gl_FragColor = vec4(c.rgb * (1.0 + vRip * 0.25), a);
}`;

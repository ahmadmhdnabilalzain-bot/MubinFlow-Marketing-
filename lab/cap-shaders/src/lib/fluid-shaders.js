// Stable-fluids passes (Stam 1999) as GLSL strings. Every pass shares
// FULL_VERT's vUv and a texel-size uniform; velocity lives in .xy.
const HEAD = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uSrc;
  uniform vec2 uTexel;`;
const at = (n) => `texture2D(uSrc, vUv + uTexel * ${n})`;

export const SPLAT = HEAD + /* glsl */ `
  uniform vec2 uPoint; uniform vec3 uValue; uniform float uRadius, uAspect;
  void main() {
    vec2 d = vUv - uPoint;
    d.x *= uAspect;
    vec3 s = exp(-dot(d, d) / uRadius) * uValue;
    gl_FragColor = vec4(texture2D(uSrc, vUv).xyz + s, 1.0);
  }`;

export const ADVECT = HEAD + /* glsl */ `
  uniform sampler2D uVel;
  uniform float uDt, uDissipation;
  void main() {
    vec2 coord = vUv - uDt * texture2D(uVel, vUv).xy * uTexel;
    vec4 r = texture2D(uSrc, coord);
    gl_FragColor = r / (1.0 + uDissipation * uDt);
  }`;

export const CURL = HEAD + /* glsl */ `
  void main() {
    float L = ${at('vec2(-1, 0)')}.y, R = ${at('vec2(1, 0)')}.y;
    float B = ${at('vec2(0, -1)')}.x, T = ${at('vec2(0, 1)')}.x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }`;

export const VORTICITY = HEAD + /* glsl */ `
  uniform sampler2D uCurl;
  uniform float uStrength, uDt;
  float c(vec2 o) { return texture2D(uCurl, vUv + uTexel * o).x; }
  void main() {
    float L = c(vec2(-1, 0)), R = c(vec2(1, 0));
    float B = c(vec2(0, -1)), T = c(vec2(0, 1)), C = c(vec2(0));
    vec2 f = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    f /= length(f) + 1e-4;
    f *= uStrength * C * vec2(1.0, -1.0);
    vec2 v = texture2D(uSrc, vUv).xy + f * uDt;
    gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
  }`;

export const DIVERGENCE = HEAD + /* glsl */ `
  void main() {
    float L = ${at('vec2(-1, 0)')}.x, R = ${at('vec2(1, 0)')}.x;
    float B = ${at('vec2(0, -1)')}.y, T = ${at('vec2(0, 1)')}.y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }`;

export const PRESSURE = HEAD + /* glsl */ `
  uniform sampler2D uDiv;
  void main() {
    float L = ${at('vec2(-1, 0)')}.x, R = ${at('vec2(1, 0)')}.x;
    float B = ${at('vec2(0, -1)')}.x, T = ${at('vec2(0, 1)')}.x;
    float d = texture2D(uDiv, vUv).x;
    gl_FragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
  }`;

export const GRADIENT = HEAD + /* glsl */ `
  uniform sampler2D uPres;
  float p(vec2 o) { return texture2D(uPres, vUv + uTexel * o).x; }
  void main() {
    vec2 v = texture2D(uSrc, vUv).xy;
    v -= vec2(p(vec2(1, 0)) - p(vec2(-1, 0)),
              p(vec2(0, 1)) - p(vec2(0, -1))) * 0.5;
    gl_FragColor = vec4(v, 0.0, 1.0);
  }`;

export const SCALE = HEAD + /* glsl */ `
  uniform float uK;
  void main() { gl_FragColor = uK * texture2D(uSrc, vUv); }`;

// Relight shader: the rendered desert lit by a lamp that follows the
// pointer. Reads the beauty render (uColor) and a camera-space normal
// map (uNormal) rendered from the same Blender camera.
export const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0); // full-screen quad
}`;

export const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uNormal;
uniform vec2 uLamp;     // lamp position, 0..1 in frame space
uniform float uHeight;  // lamp height above the surface
uniform float uAspect;  // frame width / height
uniform float uArt;     // art width / height (16 / 9)
uniform float uDim;     // ambient level of the unlit scene
varying vec2 vUv;

vec2 coverUv(vec2 uv) { // object-fit: cover, bottom aligned
  float k = uAspect / uArt;
  vec2 s = k > 1.0 ? vec2(1.0, 1.0 / k) : vec2(k, 1.0);
  return vec2(0.5 + (uv.x - 0.5) * s.x, uv.y * s.y);
}

void main() {
  vec2 uv = coverUv(vUv);
  vec3 base = texture2D(uColor, uv).rgb;
  vec3 n = normalize(texture2D(uNormal, uv).rgb * 2.0 - 1.0);
  vec2 d = (uLamp - vUv) * vec2(uAspect, 1.0);
  vec3 l = normalize(vec3(d, uHeight));
  float att = 1.0 / (1.0 + dot(d, d) * 5.0);
  float diff = max(dot(n, l), 0.0);
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, h), 0.0), 48.0);
  vec3 warm = vec3(1.0, 0.78, 0.5);
  vec3 col = base * (uDim + 1.35 * diff * att) + warm * spec * att * 0.9;
  gl_FragColor = vec4(col, 1.0);
}`;

// Backdrop: warm key at the cursor, cool rim, haze, film grain.
export const backdropVert = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }
`;

export const backdropFrag = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime, uIntro, uAspect;
uniform vec2 uMouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
  vec2 m = (uMouse - 0.5) * vec2(uAspect, 1.0);
  vec3 col = vec3(0.020, 0.014, 0.013);           // warm near-black

  // Haze drifts slowly; density is thicker near the light.
  vec2 q = p * 1.6 + vec2(uTime * 0.02, -uTime * 0.015);
  float haze = fbm(q + noise(q * 1.3 + uTime * 0.03) * 0.8);
  float dm = length(p - m);

  // Warm key: a core, a wide bloom, and shafts that fan from it.
  float core = exp(-dm * dm * 14.0);
  float wide = exp(-dm * 3.0);
  float ang = atan(p.y - m.y, p.x - m.x);
  float shafts = pow(noise(vec2(ang * 3.0, uTime * 0.05)) , 2.0);
  float key = core * 0.55 + wide * (0.16 + 0.34 * haze) + shafts * wide * 0.2;
  col += vec3(0.95, 0.36, 0.14) * key * 0.34;

  // Cool rim: grazes the top-right edge, deepens into the haze.
  float rim = smoothstep(0.1, 1.0, dot(normalize(vec2(0.7, 0.8)), p) + 0.35);
  col += vec3(0.04, 0.12, 0.24) * rim * (0.4 + 0.8 * haze);

  // Vignette and the intro: light blooms in from nothing.
  col *= 1.0 - 0.45 * smoothstep(0.35, 1.1, length(p));
  float bloom = smoothstep(0.0, 1.0, uIntro);
  col *= bloom * bloom;

  // Film grain, re-seeded every frame.
  float g = hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5;
  col += g * 0.028 * (0.4 + col.r * 3.0);
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

// Light shaft: soft across its width, fading along its length.
export const shaftVert = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
export const shaftFrag = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform vec3 uColor;
uniform float uAlpha, uTime, uSeed;
void main() {
  float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
  across = pow(max(across, 0.0), 2.2);
  float along = smoothstep(0.0, 0.25, vUv.y)
    * (1.0 - smoothstep(0.55, 1.0, vUv.y));
  float flick = 0.8 + 0.2 * sin(uTime * 0.5 + uSeed * 6.2831);
  gl_FragColor = vec4(uColor, across * along * uAlpha * flick);
}
`;

uniform sampler2D uA, uB;
uniform vec2 uRes, uCard, uMouse, uVel;
uniform float uTime, uP, uHover, uGrain, uShift;
uniform int uOct;
uniform vec3 uInk, uDeep;
varying vec2 vUv;

float sdBox(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}

// Chromatic sample: R, G, B read at slightly different offsets.
vec3 prism(sampler2D t, vec2 uv, vec2 off, float split) {
  return vec3(texture2D(t, uv + off * (1.0 + split)).r,
              texture2D(t, uv + off).g,
              texture2D(t, uv + off * (1.0 - split)).b);
}

void main() {
  vec2 px = vUv * uRes;
  vec2 c = px - uRes * vec2(0.5, 0.5 - uShift);
  float asp = uCard.x / uCard.y;
  vec2 uv = c / uCard + 0.5;
  float box = sdBox(c, uCard * 0.5, 18.0);

  // Hover: a soft lens that drags with the pointer's velocity.
  vec2 m = (uMouse * uRes - uRes * vec2(0.5, 0.5 - uShift)) / uCard + 0.5;
  vec2 dm = (uv - m) * vec2(asp, 1.0);
  float lens = exp(-dot(dm, dm) * 14.0) * uHover;
  float speed = clamp(length(uVel) * 4.0, 0.0, 1.0);
  vec2 hover = -uVel * lens * 0.35 + normalize(dm + 1e-4) * lens
    * (0.005 + 0.016 * speed) * vec2(1.0 / asp, 1.0);

  // Liquid front: noisy diagonal sweep, B is revealed behind it.
  float n = fbm(vec3(uv * vec2(asp, 1.0) * 1.1, uTime * 0.12), uOct);
  float diag = uv.x * 0.62 + (1.0 - uv.y) * 0.38;
  float edge = uP * 1.9 - 0.45 - diag + n * 0.55;
  float mixk = smoothstep(-0.06, 0.06, edge);
  float band = 1.0 - clamp(abs(edge) / 0.22, 0.0, 1.0);
  band = band * band * (3.0 - 2.0 * band);
  float sweep = sin(uP * 3.14159);
  vec2 push = vec2(0.9, -0.55) * band * 0.016 * sweep
    + vec2(n, -n) * band * 0.008 * sweep;

  float split = 0.25 + lens * 0.8 + band * 1.2 * sweep;
  vec3 a = prism(uA, uv + hover, push * 0.6 + hover * 0.25, split * 0.18);
  vec3 b = prism(uB, uv + hover, -push * 0.9 + hover * 0.25, split * 0.18);
  vec3 col = mix(a, b, mixk);
  float rim = exp(-abs(edge) * 46.0) * sweep;
  col += band * band * 0.05 * sweep + rim * vec3(0.20, 0.23, 0.30);

  // Card: rounded mask, soft shadow on the ink ground.
  vec3 ground = mix(uInk, uDeep, 0.35 * (1.0 - vUv.y));
  float shadow = exp(-max(sdBox(c - vec2(0.0, 26.0), uCard * 0.5, 18.0),
    0.0) / 46.0) * 0.55;
  ground *= 1.0 - shadow;
  vec3 outc = mix(col, ground, smoothstep(-0.5, 0.8, box));
  outc = grain(outc, gl_FragCoord.xy, uTime, uGrain);
  gl_FragColor = vec4(dither(outc, gl_FragCoord.xy, uTime), 1.0);
}

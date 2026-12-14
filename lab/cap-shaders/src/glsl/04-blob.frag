uniform sampler2D uMat;
uniform vec2 uRes, uMouse;
uniform float uTime, uGrain;
uniform int uSteps;
uniform vec3 uInk, uDeep, uCoral, uRose, uSand;
varying vec2 vUv;

// Five orbiting spheres + one on the cursor, joined by a smooth min.
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float map(vec3 p) {
  float t = uTime * 0.55;
  float d = length(p - vec3(uMouse * vec2(1.7, 1.0), 0.0)) - 0.46;
  for (int i = 0; i < 5; i++) {
    float f = float(i);
    vec3 c = vec3(sin(t * 0.9 + f * 1.7) * 1.1, cos(t * 0.7 + f * 2.3) * 0.7,
                  sin(t * 1.1 + f * 1.1) * 0.6);
    d = smin(d, length(p - c) - (0.34 + 0.07 * sin(f * 3.0 + t)), 0.62);
  }
  return d + sin(p.x * 5.0 + t) * sin(p.y * 4.0 - t) * 0.012;
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0025;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx)
                 + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

vec3 background(vec2 uv, vec2 q) {
  vec3 bg = mix(uInk, uDeep * 0.7, smoothstep(1.0, 0.0, vUv.y));
  return bg + uRose * exp(-dot(q, q) * 1.8) * 0.10;
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 q = (vUv - 0.5) * vec2(asp, 1.0) * 2.0 * max(1.0, 1.0 / asp) * 0.9;
  vec3 ro = vec3(0.0, 0.0, 4.0), rd = normalize(vec3(q, -2.6));
  vec3 col = background(vUv, q);
  float t = 0.0, d = 1.0, mind = 9.0;
  for (int i = 0; i < 64; i++) {
    if (i >= uSteps) break;
    d = map(ro + rd * t);
    mind = min(mind, d);
    t += d * 0.85;
    if (d < 0.002 || t > 8.0) break;
  }
  if (d < 0.004) {
    vec3 p = ro + rd * t, n = normalAt(p);
    vec3 base = texture2D(uMat, n.xy * 0.5 + 0.5).rgb;
    float fr = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 2.6);
    float ao = clamp(map(p + n * 0.28) / 0.28, 0.35, 1.0);
    vec3 film = mix(uRose, uCoral, 0.5 + 0.5 * sin(n.y * 3.0 + uTime * 0.3));
    col = base * mix(0.55, 1.0, ao);
    col = mix(col, film, fr * 0.6) + uCoral * pow(max(n.x, 0.0), 3.0) * 0.14;
    vec3 key = normalize(vec3(-0.4, 0.8, 0.5));
    col += uSand * pow(max(dot(reflect(rd, n), key), 0.0), 40.0) * 0.5;
  } else {
    // Misses near the silhouette: soft rim glow doubles as anti-aliasing.
    float edge = 1.0 - smoothstep(0.0, 0.03, mind);
    col = mix(col, mix(uRose, uCoral, 0.4) * 0.7, edge * edge * 0.55);
  }
  col = grain(col, gl_FragCoord.xy, uTime, uGrain);
  gl_FragColor = vec4(dither(col, gl_FragCoord.xy, uTime), 1.0);
}

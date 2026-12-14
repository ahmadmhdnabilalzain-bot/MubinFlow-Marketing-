uniform vec2 uRes, uMouse;
uniform float uTime, uDither, uGrain, uPortrait, uScroll;
uniform int uOct;
uniform vec3 uInk, uDeep, uElectric, uCoral, uRose, uSand;
varying vec2 vUv;

// Two-pass domain warp (after Inigo Quilez): the field feeds itself.
float field(vec2 p, float t, out vec2 q, out vec2 r) {
  vec3 a = vec3(p, t);
  q = vec2(fbm(a, uOct), fbm(a + vec3(5.2, 1.3, 2.8), uOct));
  vec3 b = vec3(p + 1.2 * q, t * 1.3);
  r = vec2(fbm(b + vec3(1.7, 9.2, 0.0), uOct),
           fbm(b + vec3(8.3, 2.8, 0.0), uOct));
  return fbm(vec3(p + 1.4 * r, t * 0.8), uOct) * 0.85 + 0.5;
}

vec3 ramp(float h, vec2 q, vec2 r) {
  vec3 c = mix(uInk, uDeep, smoothstep(0.10, 0.42, h));
  c = mix(c, uElectric, smoothstep(0.30, 0.62, r.x * 0.5 + 0.5) * 0.85);
  c = mix(c, uRose, smoothstep(0.52, 0.78, h) * (0.5 + 0.5 * q.y));
  c = mix(c, uCoral, smoothstep(0.55, 0.85, h + 0.25 * r.y) * 0.9);
  return mix(c, uSand, smoothstep(0.78, 0.98, h) * 0.8);
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(asp, 1.0) * mix(0.62, 0.5, uPortrait);
  p += vec2(0.15, 0.9) * uScroll;
  vec2 q, r;
  float h = field(p, uTime * 0.05 + uScroll * 1.5, q, r);
  vec3 c = ramp(h, q, r);

  // Silk: treat h as a height map, light it from the cursor.
  vec2 g = vec2(dFdx(h), dFdy(h)) * uRes.y * 0.006;
  vec3 n = normalize(vec3(-g, 1.0));
  vec3 L = normalize(vec3((uMouse - vUv) * vec2(asp, 1.0), 0.45));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, n), vec3(0, 0, 1)), 0.0, 1.0), 28.0);
  c *= 0.72 + 0.5 * diff;
  c += uSand * spec * 0.22;

  // Keep the copy zone calm: desktop left, phone bottom.
  float zone = mix(1.0 - smoothstep(0.0, 0.7, vUv.x),
                   1.0 - smoothstep(0.0, 0.55, vUv.y), uPortrait);
  c = mix(c, uInk * 1.2, zone * 0.62);

  c = grain(c, gl_FragCoord.xy, uTime, uGrain);
  c = mix(c, dither(c, gl_FragCoord.xy, uTime), uDither);
  gl_FragColor = vec4(c, 1.0);
}

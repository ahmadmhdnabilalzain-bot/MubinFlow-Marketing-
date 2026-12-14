uniform sampler2D uTex;
uniform vec2 uRes, uTilt, uCentre;
uniform float uTime, uGrain, uScroll;
uniform int uSteps;
uniform vec3 uInk, uSand, uCoral;
varying vec2 vUv;

// Real interface screen behind a raymarched slab of bevelled glass.
float sdSlab(vec3 p, vec3 b, float r) {
  vec3 d = abs(p) - b + r;
  return length(max(d, 0.0)) + min(max(max(d.x, d.y), d.z), 0.0) - r;
}

mat2 rot(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); }

vec3 slabP(vec3 p) {
  p.yz *= rot(uTilt.y * 0.28);
  p.xz *= rot(uTilt.x * 0.34);
  return p;
}

float map(vec3 p) {
  return sdSlab(slabP(p - vec3(uCentre, 0.0)), vec3(0.95, 0.55, 0.16), 0.15);
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.002;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx)
                 + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

// Cover-fit the screen texture, with a slow scroll parallax.
vec3 screen(vec2 uv) {
  float asp = uRes.x / uRes.y, ta = 1.6;
  vec2 s = asp > ta ? vec2(1.0, ta / asp) : vec2(asp / ta, 1.0);
  vec2 c = (uv - 0.5) * s * (1.0 - 0.06 * uScroll) + 0.5;
  c.y += uScroll * 0.03;
  return texture2D(uTex, clamp(c, 0.0, 1.0)).rgb;
}

// Frosted taps: five reads averaged, offset grows with the blur radius.
vec3 frosted(vec2 uv, float r) {
  vec3 a = screen(uv) * 0.4;
  a += screen(uv + vec2(r, 0.0)) * 0.15 + screen(uv - vec2(r, 0.0)) * 0.15;
  a += screen(uv + vec2(0.0, r)) * 0.15;
  return a + screen(uv - vec2(0.0, r)) * 0.15;
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 q = (vUv - 0.5) * vec2(asp, 1.0) * 2.0 * max(1.0, 1.0 / asp) * 0.95;
  vec3 ro = vec3(0.0, 0.0, 4.0), rd = normalize(vec3(q, -3.0));
  vec3 base = screen(vUv);
  base = base * 1.35 * (1.0 - 0.4 * smoothstep(0.6, 1.8, length(q) * 0.75));
  float t = 0.0, d = 1.0;
  for (int i = 0; i < 64; i++) {
    if (i >= uSteps) break;
    d = map(ro + rd * t);
    t += d;
    if (d < 0.002 || t > 7.0) break;
  }
  vec3 col = base;
  if (d < 0.004) {
    vec3 p = ro + rd * t, n = normalAt(p);
    vec3 nl = slabP(n);   // slab space: flat face is (0, 0, 1)
    float bevel = 1.0 - clamp(nl.z, 0.0, 1.0);
    // Bend follows the bevel only: the flat face adds no shift.
    vec2 off = -nl.xy * 0.42;
    vec2 uv = vUv + off * vec2(1.0 / asp, 1.0) * 0.5;
    uv = clamp(uv, 0.002, 0.998);
    float blur = 0.0016 + bevel * 0.004;
    col = vec3(frosted(uv + off * 0.04, blur).r,
               frosted(uv, blur).g,
               frosted(uv - off * 0.04, blur).b);
    col = col * 1.08 + 0.025;
    float fres = pow(bevel, 1.6);
    col += uSand * 0.07 * (0.6 + 0.4 * q.y);
    vec3 key = normalize(vec3(-0.5, 0.7, 0.6));
    float spec = pow(max(dot(reflect(rd, n), key), 0.0), 60.0);
    col += uSand * (fres * 0.55 + spec * 0.9);
    vec3 kick = normalize(vec3(0.7, -0.6, 0.4));
    col += uCoral * pow(max(dot(reflect(rd, n), kick), 0.0), 24.0) * 0.35;
  }
  col = grain(col, gl_FragCoord.xy, uTime, uGrain);
  gl_FragColor = vec4(dither(col, gl_FragCoord.xy, uTime), 1.0);
}

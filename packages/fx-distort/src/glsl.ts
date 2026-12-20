// The shader source of each effect: `vec4 fx(vec4 c, vec2 uv)` as the
// layer stack asks, with helper functions above it. The formulas are
// the ones in maths.ts and shatter.ts.

const ASPECT = "float a = u_res.x / u_res.y;";
const OFF = (c: string) => `vec2 d = vec2((uv.x - ${c}.x) * a, uv.y - ${c}.y);`;
const BACK = (c: string) => `px(vec2(d.x / a + ${c}.x, d.y + ${c}.y))`;
const BACK_UV = (c: string) => `vec2(d.x / a + ${c}.x, d.y + ${c}.y)`;

export const SWIRL = `vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  ${OFF("u_centre")}
  float t = clamp(1. - length(d) / u_radius, 0., 1.);
  float g = u_strength * t * t, s = sin(g), k = cos(g);
  d = vec2(d.x * k - d.y * s, d.x * s + d.y * k);
  return ${BACK("u_centre")};
}`;

export const POLAR = `vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  ${OFF("u_centre")}
  vec2 m;
  if (u_unwrap >= .5) {
    float th = (uv.x - .5) * 6.283185307179586, r = uv.y * .5;
    d = vec2(r * sin(th), r * cos(th));
    m = ${BACK_UV("u_centre")};
  } else {
    m = vec2(atan(d.x, d.y) / 6.283185307179586 + .5, length(d) / .5);
  }
  return px(uv + (m - uv) * u_amount);
}`;

export const STRETCH = `vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  ${OFF("u_centre")}
  float g = radians(u_angle);
  vec2 ax = vec2(cos(g), sin(g)), pe = vec2(-ax.y, ax.x);
  float across = dot(d, pe);
  float w = exp(-pow(across / u_width, 2.));
  float l = dot(d, ax) / (1. + u_amount * w);
  d = ax * l + pe * across;
  return ${BACK("u_centre")};
}`;

export const LIQUIFY = `vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  float x = uv.x * a, y = uv.y, k = u_scale * 6.283185307179586;
  float t = u_time * u_speed;
  float ox = sin(y * k + t) + .5 * sin(y * k * 2.1 - t * 1.7 + 1.3);
  float oy = cos(x * k * 1.13 + t * 1.3)
    + .5 * cos(x * k * 2.3 + t * .9 + 2.1);
  return px(vec2(uv.x + ox * u_amount / a, uv.y + oy * u_amount));
}`;

export const FLOW = `vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  vec2 f = vec2(0.);
  float an[3] = float[3](.6, 2.1, 3.9);
  for (int i = 0; i < 3; i++) {
    vec2 dir = vec2(cos(an[i]), sin(an[i]));
    float arg = dot(vec2(uv.x * a, uv.y), dir) * u_scale * 6.283185307179586
      + u_time * u_speed * (1. + float(i) * .37) + float(i) * 1.9;
    f += cos(arg) * vec2(dir.y, -dir.x);
  }
  f = f / 3. * u_amount / vec2(a, 1.);
  vec4 s = vec4(0.);
  for (int j = 0; j < 5; j++) {
    float k = 1. + u_smear * (float(j) / 4. - .5) * 2.;
    vec4 t = px(uv + f * k);
    s += vec4(t.rgb * t.a, t.a);
  }
  s /= 5.;
  return s.a > 0. ? vec4(s.rgb / s.a, s.a) : vec4(0.);
}`;

export const SHATTER = `
vec2 hash2(vec2 id) {
  vec2 p = fract(id * vec2(.1031, .103));
  p += dot(p, p.yx + 33.33);
  return fract((p.xx + p.yx) * p.yx);
}
vec2 seedOf(vec2 id) { return id + .5 + (hash2(id) - .5) * .8; }
vec2 nearestId(vec2 q) {
  vec2 cq = floor(q), best = cq;
  float bd = 1e9;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = cq + vec2(i, j);
    float d = distance(q, seedOf(id));
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}
vec4 fx(vec4 c, vec2 uv) {
  ${ASPECT}
  vec2 pt = vec2(uv.x * a, uv.y) * u_cells;
  vec2 cc = u_centre * vec2(a, 1.) * u_cells;
  vec2 cp = floor(pt);
  vec4 best = vec4(0.);
  float bz = -1.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = cp + vec2(i, j), s = seedOf(id), h = hash2(id + 17.);
    vec2 dir = s - cc;
    float n = max(length(dir), 1e-6);
    float k = u_amount * (.35 + .65 * h.x) * .9;
    float ang = (h.y - .5) * 2. * u_spin * u_amount;
    vec2 r = pt - s - dir / n * k;
    vec2 q = s + vec2(r.x * cos(ang) - r.y * sin(ang),
      r.x * sin(ang) + r.y * cos(ang));
    if (nearestId(q) != id || h.x <= bz) continue;
    vec2 uq = vec2(q.x / u_cells / a, q.y / u_cells);
    if (uq.x < 0. || uq.x > 1. || uq.y < 0. || uq.y > 1.) continue;
    bz = h.x;
    vec4 t = px(uq);
    best = vec4(t.rgb * (1. - u_shade * u_amount * h.y), t.a);
  }
  return best;
}`;

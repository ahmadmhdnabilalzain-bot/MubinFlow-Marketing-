// WGSL for the WebGPU rung: one compute pass moves every particle,
// one render pass draws each as a soft quad. The rules are the ones
// in sim.ts.
const HEAD = `
struct P { pos: vec2f, vel: vec2f }
struct U { dt: f32, t: f32, aspect: f32, dir: f32, ptr: vec2f,
  on: f32, n: f32, size: f32 }
@group(0) @binding(1) var<uniform> u: U;
fn hash(n: u32) -> f32 {
  var h = n * 747796405u + 2891336453u;
  h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  h = (h >> 22u) ^ h;
  return f32(h) / 4294967296.0;
}
`;

export const COMPUTE = HEAD + `
@group(0) @binding(0) var<storage, read_write> ps: array<P>;
fn flow(p: vec2f) -> vec2f {
  return 0.12 * vec2f(sin(p.y * 2.3 + u.t * 0.4),
    cos(p.x * 1.9 - u.t * 0.35));
}
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= u32(u.n)) { return; }
  var p = ps[i];
  let salt = (i % 4u) == 0u;
  let mem = 0.18 * u.aspect;
  let f = flow(p.pos);
  var tv = vec2f(u.dir * 0.34, 0.0) + f;
  if (p.pos.x * u.dir > mem) { tv = vec2f(u.dir * 0.17, 0.0) + 0.5 * f; }
  if (salt && p.pos.x * u.dir > mem - 0.05) {
    tv = vec2f(-u.dir * 0.04, select(-1.0, 1.0, hash(i) > 0.5) * 0.45);
  }
  let d = p.pos - u.ptr;
  let r = length(d);
  if (u.on > 0.5 && r < 0.35 && r > 0.0001) {
    tv += normalize(d) * (0.35 - r) * 3.0;
  }
  p.vel = mix(p.vel, tv, 1.0 - exp(-u.dt * 3.0));
  p.pos += p.vel * u.dt;
  if (salt && p.pos.x * u.dir > mem) { p.pos.x = mem * u.dir; }
  let gone = p.pos.x * u.dir > u.aspect + 0.15 || abs(p.pos.y) > 1.08 ||
    p.pos.x * u.dir < -u.aspect - 0.4;
  if (gone) {
    let k = i * 7919u + u32(floor(u.t * 60.0));
    p.pos = vec2f(-u.dir * (u.aspect + 0.05), hash(k) * 2.0 - 1.0);
    p.vel = vec2f(u.dir * 0.3, 0.0);
  }
  ps[i] = p;
}`;

export const RENDER = HEAD + `
@group(0) @binding(0) var<storage, read> ps: array<P>;
struct V { @builtin(position) pos: vec4f, @location(0) uv: vec2f,
  @location(1) col: vec4f }
@vertex
fn vs(@builtin(vertex_index) vi: u32,
    @builtin(instance_index) ii: u32) -> V {
  var q = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0),
    vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0),
    vec2f(1.0, 1.0));
  let p = ps[ii];
  let c = q[vi];
  let salt = (ii % 4u) == 0u;
  let mem = 0.18 * u.aspect;
  var rgb = vec3f(0.30, 0.62, 0.82);
  if (salt) { rgb = vec3f(0.95, 0.66, 0.30); }
  else if (p.pos.x * u.dir > mem) { rgb = vec3f(0.45, 0.95, 1.0); }
  let sp = min(length(p.vel), 0.6);
  let rad = u.size * select(1.0, 1.35, salt);
  var o: V;
  o.pos = vec4f((p.pos.x + c.x * rad) / u.aspect, p.pos.y + c.y * rad,
    0.0, 1.0);
  o.uv = c;
  o.col = vec4f(rgb, 0.35 + 0.5 * sp);
  return o;
}
@fragment
fn fs(i: V) -> @location(0) vec4f {
  let d = length(i.uv);
  if (d > 1.0) { discard; }
  return vec4f(i.col.rgb, i.col.a * (1.0 - d * d));
}`;

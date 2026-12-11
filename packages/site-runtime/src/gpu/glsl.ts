// GLSL ES 3.00 for the WebGL2 rung. The update pass is a vertex
// shader that writes the next state through transform feedback, so
// the particles still move on the GPU, as in the WebGPU compute pass.
// The rules are the ones in sim.ts.
const HEAD = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uA;  // dt, t, aspect, dir
uniform vec4 uB;  // pointer x, pointer y, on, count
uniform float uSize; // point diameter in device pixels
in vec4 aState;
float hash(uint n) {
  uint h = n * 747796405u + 2891336453u;
  h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  h = (h >> 22u) ^ h;
  return float(h) / 4294967296.0;
}
`;

export const UPDATE_VS = HEAD + `
out vec4 vState;
void main() {
  uint i = uint(gl_VertexID);
  vec2 pos = aState.xy, vel = aState.zw;
  float dt = uA.x, t = uA.y, asp = uA.z, dir = uA.w;
  bool salt = (i % 4u) == 0u;
  float mem = 0.18 * asp;
  vec2 f = 0.12 * vec2(sin(pos.y * 2.3 + t * 0.4),
    cos(pos.x * 1.9 - t * 0.35));
  vec2 tv = vec2(dir * 0.34, 0.0) + f;
  if (pos.x * dir > mem) tv = vec2(dir * 0.17, 0.0) + 0.5 * f;
  if (salt && pos.x * dir > mem - 0.05)
    tv = vec2(-dir * 0.04, (hash(i) > 0.5 ? 1.0 : -1.0) * 0.45);
  vec2 d = pos - uB.xy;
  float r = length(d);
  if (uB.z > 0.5 && r < 0.35 && r > 0.0001)
    tv += normalize(d) * (0.35 - r) * 3.0;
  vel = mix(vel, tv, 1.0 - exp(-dt * 3.0));
  pos += vel * dt;
  if (salt && pos.x * dir > mem) pos.x = mem * dir;
  bool gone = pos.x * dir > asp + 0.15 || abs(pos.y) > 1.08 ||
    pos.x * dir < -asp - 0.4;
  if (gone) {
    uint k = i * 7919u + uint(floor(t * 60.0));
    pos = vec2(-dir * (asp + 0.05), hash(k) * 2.0 - 1.0);
    vel = vec2(dir * 0.3, 0.0);
  }
  vState = vec4(pos, vel);
  gl_Position = vec4(0.0);
}`;

export const UPDATE_FS = `#version 300 es
precision lowp float;
out vec4 o;
void main() { o = vec4(0.0); }`;

export const DRAW_VS = HEAD + `
out vec4 vCol;
void main() {
  uint i = uint(gl_VertexID);
  bool salt = (i % 4u) == 0u;
  float asp = uA.z, dir = uA.w;
  vec3 rgb = vec3(0.30, 0.62, 0.82);
  if (salt) rgb = vec3(0.95, 0.66, 0.30);
  else if (aState.x * dir > 0.18 * asp) rgb = vec3(0.45, 0.95, 1.0);
  float sp = min(length(aState.zw), 0.6);
  vCol = vec4(rgb, 0.35 + 0.5 * sp);
  gl_PointSize = uSize * (salt ? 1.35 : 1.0);
  gl_Position = vec4(aState.x / asp, aState.y, 0.0, 1.0);
}`;

export const DRAW_FS = `#version 300 es
precision mediump float;
in vec4 vCol;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  o = vec4(vCol.rgb, vCol.a * (1.0 - d * d));
}`;

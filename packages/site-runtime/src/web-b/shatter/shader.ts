// The burst, twice over: `poseAt` in code (tests read it) and the same
// formula as a vertex shader (the page draws it). One scroll number,
// 0 to 1, sets every shard: 0 up to HOLD is the whole object, then
// shards fly out, staggered, and are still moving at the end.
export type V3 = [number, number, number];
export const HOLD = 0.1;       // scroll share that keeps the object whole
export const STAGGER = 0.25;   // scroll share the shard starts are spread over
export const GRAVITY = 0.6;    // sink, in object radii, by the end

export interface Motion {
  centre: V3;      // where the shard (or group) sits whole
  dir: V3;         // unit direction out of the object
  reach: number;   // distance at the end, in object radii
  axis: V3;        // unit spin axis
  turn: number;    // radians turned by the end
  stag: number;    // 0..1, when it starts within the stagger
}
export interface Pose { offset: V3; axis: V3; angle: number }

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const len = (v: V3): number => Math.hypot(v[0], v[1], v[2]);
const unit = (v: V3): V3 => {
  const l = len(v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

// Share of the burst a shard has done at scroll p. 0 means untouched.
export function burstAt(p: number, stag: number): number {
  const t = clamp01((p - HOLD - stag * STAGGER) / (1 - HOLD - STAGGER));
  return t * t * (3 - 2 * t);
}

export function poseAt(m: Motion, p: number, radius: number): Pose {
  const b = burstAt(p, m.stag);
  const d = m.reach * radius * b, g = GRAVITY * radius * b * b;
  return { offset: [m.dir[0] * d, m.dir[1] * d - g, m.dir[2] * d],
    axis: m.axis, angle: m.turn * b };
}

// Spin and speed come from a small hash of the shard's place, so the
// same asset always bursts the same way.
const hash = (v: V3, k: number): number => {
  const s = Math.sin(v[0] * 127.1 + v[1] * 311.7 + v[2] * 74.7 + k * 19.19);
  return (s * 43758.5453) % 1 + (s < 0 ? 1 : 0);
};

export function motionFor(centre: V3, whole: V3): Motion {
  const out: V3 = [centre[0] - whole[0], centre[1] - whole[1] + 0.05,
    centre[2] - whole[2]];
  const axis = unit([hash(centre, 1) - 0.5, hash(centre, 2) - 0.5,
    hash(centre, 3) - 0.5]);
  return { centre, dir: unit(out), reach: 1.2 + hash(centre, 4) * 1.4,
    axis, turn: (hash(centre, 5) - 0.5) * 6, stag: hash(centre, 6) };
}

// Same maths in GLSL. Per vertex: aCentre, aDir (xyz) with reach in w,
// aSpin (axis xyz, turn w), aStag, aInner. Uniforms: uProgress, uRadius.
export const VERTEX = `
attribute vec3 aCentre; attribute vec4 aDir; attribute vec4 aSpin;
attribute float aStag; attribute float aInner;
uniform float uProgress; uniform float uRadius;
varying vec3 vNormal; varying float vInner;
const float HOLD = ${HOLD.toFixed(2)};
const float STAGGER = ${STAGGER.toFixed(2)};
const float GRAVITY = ${GRAVITY.toFixed(2)};
vec3 turn(vec3 v, vec3 k, float a) {
  return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a));
}
void main() {
  float t = clamp((uProgress - HOLD - aStag * STAGGER) /
    (1.0 - HOLD - STAGGER), 0.0, 1.0);
  float b = t * t * (3.0 - 2.0 * t);
  float a = aSpin.w * b;
  vec3 p = aCentre + turn(position - aCentre, aSpin.xyz, a);
  p += aDir.xyz * aDir.w * uRadius * b;
  p.y -= GRAVITY * uRadius * b * b;
  vNormal = normalize(normalMatrix * turn(normal, aSpin.xyz, a));
  vInner = aInner;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

export const FRAGMENT = `
varying vec3 vNormal; varying float vInner;
uniform vec3 uOuter; uniform vec3 uInner;
void main() {
  vec3 n = normalize(vNormal);
  float k = 0.28 + 0.72 * max(dot(n, normalize(vec3(0.5, 0.8, 0.6))), 0.0);
  gl_FragColor = vec4(mix(uOuter, uInner, vInner) * k, 1.0);
}`;

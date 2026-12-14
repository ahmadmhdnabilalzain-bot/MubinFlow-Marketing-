// 20k+ particles morphing on the GPU: dial dust, then three
// deliverables, then the fan that waits for approval.
import * as THREE from 'three';
import { RINGS } from '../shared/layout.js';

const VERT = /* glsl */ `
attribute vec3 aT0; attribute vec3 aT1; attribute vec3 aT2;
attribute vec3 aT3; attribute vec4 aTone; attribute vec4 aRand;
uniform float uStage, uTime, uScale, uApprove, uSize, uDim;
varying float vTone; varying float vA; varying float vW;
vec3 orbit(vec3 p, float t) {
  float r = length(p.xz);
  float a = t * (0.05 + 0.18 / (1.0 + r)) * (aRand.w > .5 ? 1. : -1.);
  float c = cos(a), s = sin(a);
  return vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
}
void main() {
  float seg = floor(min(uStage, 3.999));
  float f = uStage - seg;
  float k = smoothstep(aRand.x * .5, aRand.x * .5 + .5, f);
  vec3 s = orbit(position, uTime);
  vec3 a = seg < .5 ? s : seg < 1.5 ? aT0 : seg < 2.5 ? aT1 : aT2;
  vec3 b = seg < .5 ? aT0 : seg < 1.5 ? aT1 : seg < 2.5 ? aT2 : aT3;
  float ta = seg < .5 ? aRand.z * .66 : seg < 1.5 ? aTone.x
    : seg < 2.5 ? aTone.y : aTone.z;
  float tb = seg < .5 ? aTone.x : seg < 1.5 ? aTone.y
    : seg < 2.5 ? aTone.z : aTone.w;
  vec3 p = mix(a, b, k);
  float bump = sin(k * 3.14159);
  vec3 sw = vec3(sin(aRand.y * 40. + uTime), cos(aRand.z * 30. - uTime),
    sin(aRand.x * 50. + uTime * .7));
  p += sw * bump * 1.4;
  float settle = 1.0 - bump;
  p += sw * .035 * settle * step(.5, uStage);
  vTone = mix(ta, tb, k);
  float w = uApprove * 3.2 - (p.y + 3.5) * .35 - aRand.x * .3;
  vW = smoothstep(0., .6, w);
  vW *= step(3.5, uStage);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float dust = seg < .5 ? 1. - k : 0.;
  float sz = uSize * (.55 + aRand.y * .9) * (1. + bump * .6 + vW * .5)
    * (1. - dust * .35);
  gl_PointSize = max(1., sz * uScale / -mv.z);
  vA = (.5 + aRand.z * .4) * (1. - dust * .6) * uDim;
}`;

const FRAG = /* glsl */ `
precision highp float;
varying float vTone; varying float vA; varying float vW;
void main() {
  float d = length(gl_PointCoord - .5);
  float m = smoothstep(.5, .12, d);
  if (m < .02) discard;
  vec3 dim = vec3(.227, .27, .322), mid = vec3(.545, .592, .639);
  vec3 paper = vec3(.957, .965, .973), mint = vec3(.31, .749, .639);
  vec3 c = mix(dim, mid, smoothstep(0., .33, vTone));
  c = mix(c, paper, smoothstep(.33, .66, vTone));
  c = mix(c, mint, smoothstep(.66, 1., vTone));
  c = mix(c, mint * 1.25, vW);
  gl_FragColor = vec4(c, min(1., m * vA * 1.5));
}`;

const TOTAL = RINGS.reduce((s, r) => s + r.r, 0);
function pickRing() {
  let q = Math.random() * TOTAL;
  for (const r of RINGS) { q -= r.r; if (q <= 0) return r; }
  return RINGS[3];
}

export function makeParticles(n, tg) {
  const pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const ring = pickRing();
    const r = ring.r + (Math.random() - 0.5) * 0.36;
    const a = Math.random() * Math.PI * 2;
    pos.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.3, Math.sin(a) * r],
      i * 3);
    rnd.set([Math.random(), Math.random(), Math.random(), Math.random()],
      i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tg.T.forEach((t, i) => geo.setAttribute('aT' + i,
    new THREE.BufferAttribute(t, 3)));
  geo.setAttribute('aTone', new THREE.BufferAttribute(tg.tone, 4));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true,
    depthWrite: false,
    uniforms: { uStage: { value: 0 }, uTime: { value: 0 },
      uScale: { value: 600 }, uApprove: { value: 0 }, uDim: { value: 1 },
      uSize: { value: 0.04 } },
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

export function setTargets(pts, tg) {
  const g = pts.geometry;
  tg.T.forEach((t, i) => {
    g.getAttribute('aT' + i).array.set(t);
    g.getAttribute('aT' + i).needsUpdate = true;
  });
  g.getAttribute('aTone').array.set(tg.tone);
  g.getAttribute('aTone').needsUpdate = true;
}

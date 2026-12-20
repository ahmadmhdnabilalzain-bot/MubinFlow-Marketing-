// Smoke ribbons on a GPU strip. Each ribbon is a flat strip of
// triangles that always turns its face to the viewer. The geometry is
// built once and never touched again: the vertex shader bends every
// ribbon along a slow curve of sines and widens it in the middle, so
// the cost per frame is one draw and no CPU work. The centre line is
// written twice (here, and in GLSL) so tests can follow it.
import {
  BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial,
} from "three";
import type { Rgb } from "./fog";

export interface RibbonOptions {
  count: number;
  // Points along each ribbon.
  segments: number;
  length: number;
  width: number;
  // Spread of the ribbons across depth.
  spread: number;
  // Height of the lowest line above the ground.
  height: number;
  // Climb from one end to the other.
  rise: number;
  sway: number;
  // Seconds of animation per second of the page clock.
  speed: number;
  opacity: number;
  colour: Rgb;
}

export const RIBBON_DEFAULT: RibbonOptions = {
  count: 6, segments: 96, length: 14, width: 1.4, spread: 5, height: 0.8,
  rise: 1.6, sway: 0.9, speed: 0.35, opacity: 0.32,
  colour: [0.86, 0.8, 0.72],
};

// The caps. A phone gets fewer, shorter ribbons.
export const RIBBON_CAPS = {
  full: { count: 8, segments: 128 }, phone: { count: 3, segments: 40 },
};

const fin = (v: number, d: number) => Number.isFinite(v) ? v : d;

export function ribbonOptions(over: Partial<RibbonOptions> = {},
  tier: keyof typeof RIBBON_CAPS = "full"): RibbonOptions {
  const o = { ...RIBBON_DEFAULT, ...over }, cap = RIBBON_CAPS[tier];
  const clampInt = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, Math.round(fin(v, lo))));
  return { ...o, count: clampInt(o.count, 1, cap.count),
    segments: clampInt(o.segments, 4, cap.segments),
    length: Math.max(0.1, fin(o.length, 14)),
    width: Math.max(0.01, fin(o.width, 1)),
    opacity: Math.min(1, Math.max(0, fin(o.opacity, 0.3))) };
}

// One point on a ribbon's centre line: ribbon r, along-length u in
// 0..1, clock t in seconds. Mirrors `centre` in the vertex shader.
export function ribbonCentre(r: number, u: number, t: number,
  o: RibbonOptions): [number, number, number] {
  const ph = r * 1.7, sp = t * o.speed;
  const f = o.count > 1 ? r / (o.count - 1) - 0.5 : 0;
  return [
    (u - 0.5) * o.length + Math.sin(u * 3 + sp + ph) * o.sway * (0.4 + u),
    o.height + f * 0.6 + Math.sin(u * 2.3 - sp * 0.8 + ph * 1.3) *
      o.sway * 0.5 + u * o.rise,
    f * o.spread + Math.sin(u * 2 + sp * 0.6 + ph * 0.7) * o.sway * 0.6,
  ];
}

export const ribbonVertexCount = (count: number, segments: number) =>
  count * (segments + 1) * 2;
export const ribbonIndexCount = (count: number, segments: number) =>
  count * segments * 6;

// Two vertices (one each side) per point, two triangles per segment.
export function ribbonGeometry(count: number, segments: number):
  BufferGeometry {
  const n = ribbonVertexCount(count, segments);
  const rib = new Float32Array(n), u = new Float32Array(n);
  const side = new Float32Array(n);
  const idx = new Uint32Array(ribbonIndexCount(count, segments));
  let v = 0, k = 0;
  for (let r = 0; r < count; r++) {
    for (let s = 0; s <= segments; s++) {
      for (const sd of [-1, 1]) {
        rib[v] = r; u[v] = s / segments; side[v] = sd; v++;
      }
      if (s === segments) continue;
      const a = r * (segments + 1) * 2 + s * 2;
      idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], k); k += 6;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("aRibbon", new BufferAttribute(rib, 1));
  g.setAttribute("aU", new BufferAttribute(u, 1));
  g.setAttribute("aSide", new BufferAttribute(side, 1));
  g.setIndex(new BufferAttribute(idx, 1));
  return g;
}

export const RIBBON_VERT = /* glsl */ `
attribute float aRibbon, aU, aSide;
uniform float uTime, uCount, uLength, uWidth, uSpread, uHeight, uRise,
  uSway, uSpeed;
varying float vEdge, vU, vR;
vec3 centre(float r, float u) {
  float ph = r * 1.7, sp = uTime * uSpeed;
  float f = uCount > 1.0 ? r / (uCount - 1.0) - 0.5 : 0.0;
  return vec3(
    (u - 0.5) * uLength + sin(u * 3.0 + sp + ph) * uSway * (0.4 + u),
    uHeight + f * 0.6 + sin(u * 2.3 - sp * 0.8 + ph * 1.3) * uSway * 0.5
      + u * uRise,
    f * uSpread + sin(u * 2.0 + sp * 0.6 + ph * 0.7) * uSway * 0.6);
}
void main() {
  vec3 c = centre(aRibbon, aU);
  vec3 tg = centre(aRibbon, min(aU + 0.01, 1.0)) -
    centre(aRibbon, max(aU - 0.01, 0.0));
  vec3 wc = (modelMatrix * vec4(c, 1.0)).xyz;
  vec3 side = cross(normalize(tg + 1e-5), normalize(cameraPosition - wc));
  float jitter = fract(sin(aRibbon * 12.9898) * 43758.5453);
  float w = uWidth * (0.3 + 0.7 * sin(3.14159 * aU)) * (0.7 + 0.3 * jitter);
  vec3 p = wc + normalize(side + 1e-5) * aSide * w * 0.5;
  vEdge = aSide; vU = aU; vR = aRibbon;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const RIBBON_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColour;
uniform float uOpacity, uTime, uSpeed;
varying float vEdge, vU, vR;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float soft = 1.0 - vEdge * vEdge;
  float ends = smoothstep(0.0, 0.18, vU) * (1.0 - smoothstep(0.72, 1.0, vU));
  float n = noise(vec2(vU * 6.0 - uTime * uSpeed * 0.5, vEdge + vR * 3.1));
  gl_FragColor = vec4(uColour, uOpacity * soft * ends * (0.5 + 0.5 * n));
  #include <colorspace_fragment>
}
`;

export interface Ribbons {
  mesh: Mesh;
  options: RibbonOptions;
  setTime: (t: number) => void;
  dispose: () => void;
}

export function createRibbons(o: RibbonOptions): Ribbons {
  const geometry = ribbonGeometry(o.count, o.segments);
  const num = (value: number) => ({ value });
  const material = new ShaderMaterial({
    uniforms: { uTime: num(0), uCount: num(o.count), uLength: num(o.length),
      uWidth: num(o.width), uSpread: num(o.spread), uHeight: num(o.height),
      uRise: num(o.rise), uSway: num(o.sway), uSpeed: num(o.speed),
      uOpacity: num(o.opacity), uColour: { value: [...o.colour] } },
    vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG,
    transparent: true, depthWrite: false, side: DoubleSide,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return {
    mesh, options: o,
    setTime: (t) => { material.uniforms["uTime"]!.value = t; },
    dispose: () => { geometry.dispose(); material.dispose(); },
  };
}

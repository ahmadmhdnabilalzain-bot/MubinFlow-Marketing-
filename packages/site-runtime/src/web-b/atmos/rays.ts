// Light shafts: a radial blur of "where the sky is visible" towards
// the light, drawn on a small render target and added to the picture.
// Phones skip it. The march is written twice, as a plain function for
// tests and as GLSL, with the same constants.
import {
  BufferAttribute, BufferGeometry, ShaderMaterial, Vector2, type Camera,
  type Vector3,
} from "three";
import type { Rgb } from "./fog";

export interface RaysOptions {
  // Steps along each pixel's path to the light.
  samples: number;
  // Size of the shaft target against the screen, 0.25 to 1.
  scale: number;
  // How much light survives each step.
  decay: number;
  // How far towards the light each pixel marches (1 reaches it).
  density: number;
  // Light taken at each step.
  weight: number;
  // Overall gain.
  exposure: number;
  // Radius of the light's glow, in screen widths.
  radius: number;
  colour: Rgb;
}

export const RAYS_DEFAULT: RaysOptions = {
  samples: 40, scale: 0.5, decay: 0.955, density: 0.95, weight: 0.06,
  exposure: 1, radius: 0.45, colour: [1, 0.86, 0.62],
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

export function raysOptions(over: Partial<RaysOptions> = {}): RaysOptions {
  const o = { ...RAYS_DEFAULT, ...over };
  return { ...o, samples: Math.round(clamp(o.samples, 8, 64)),
    scale: clamp(o.scale, 0.25, 1), decay: clamp(o.decay, 0.5, 1),
    density: clamp(o.density, 0.1, 1), weight: clamp(o.weight, 0, 1),
    exposure: clamp(o.exposure, 0, 8), radius: clamp(o.radius, 0.05, 2) };
}

export interface LightScreen { u: number; v: number; visible: boolean }

// Where a point light lands on screen. Behind the camera it is not
// visible, and the shafts turn off instead of pointing the wrong way.
export function lightScreen(camera: Camera, world: Vector3): LightScreen {
  const p = world.clone().applyMatrix4(camera.matrixWorldInverse)
    .applyMatrix4(camera.projectionMatrix);
  const v = world.clone().applyMatrix4(camera.matrixWorldInverse);
  return { u: p.x * 0.5 + 0.5, v: p.y * 0.5 + 0.5, visible: v.z < 0 };
}

// The march for one pixel. `sky(u, v)` is 1 where the sky shows.
export function shaftAt(sky: (u: number, v: number) => number, u: number,
  v: number, light: { u: number; v: number }, o: RaysOptions): number {
  const du = (u - light.u) * o.density / o.samples;
  const dv = (v - light.v) * o.density / o.samples;
  let illum = 1, acc = 0, x = u, y = v;
  for (let i = 0; i < o.samples; i++) {
    x -= du; y -= dv;
    const cx = clamp(x, 0, 1), cy = clamp(y, 0, 1);
    const d = Math.hypot(cx - light.u, cy - light.v);
    const glow = Math.max(0, 1 - d / o.radius);
    acc += sky(cx, cy) * glow * glow * illum * o.weight;
    illum *= o.decay;
  }
  return acc * o.exposure;
}

// One big triangle that covers the screen: no seam, one draw.
export function fullscreenTriangle(): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(
    new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
}
export const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const SHAFT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDepth;
uniform vec2 uLight;
uniform float uDecay, uDensity, uWeight, uExposure, uRadius, uOn;
varying vec2 vUv;
void main() {
  vec2 delta = (vUv - uLight) * uDensity / float(SAMPLES);
  vec2 p = vUv;
  float illum = 1.0, acc = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    p -= delta;
    vec2 c = clamp(p, 0.0, 1.0);
    float sky = step(0.99999, texture2D(tDepth, c).x);
    float glow = max(0.0, 1.0 - distance(c, uLight) / uRadius);
    acc += sky * glow * glow * illum * uWeight;
    illum *= uDecay;
  }
  gl_FragColor = vec4(vec3(acc * uExposure * uOn), 1.0);
}
`;

export function shaftMaterial(o: RaysOptions): ShaderMaterial {
  return new ShaderMaterial({
    defines: { SAMPLES: o.samples },
    uniforms: { tDepth: { value: null }, uLight: { value: new Vector2() },
      uDecay: { value: o.decay }, uDensity: { value: o.density },
      uWeight: { value: o.weight }, uExposure: { value: o.exposure },
      uRadius: { value: o.radius }, uOn: { value: 1 } },
    vertexShader: FULLSCREEN_VERT, fragmentShader: SHAFT_FRAG,
    depthTest: false, depthWrite: false,
  });
}

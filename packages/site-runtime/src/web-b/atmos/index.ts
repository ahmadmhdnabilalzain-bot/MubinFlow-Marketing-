// Atmosphere for a 3D hero: height fog, light shafts and smoke
// ribbons. One render of the scene into a target with a depth texture;
// the shafts are one small pass on a quarter or half size target; the
// fog and the shafts meet the picture in one full-screen composite.
// A phone keeps the fog and a few ribbons and drops the shafts; no
// WebGL or a data saver gives no plan, so the page keeps its still.
import {
  BufferGeometry, Camera, DepthTexture, Group, HalfFloatType, Matrix4, Mesh,
  PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3,
  WebGLRenderTarget, type Texture, type WebGLRenderer,
} from "three";
import type { Env } from "../../capabilities";
import { pixelRatioCap } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import { FOG_GLSL, fogOptions, type FogOptions } from "./fog";
import {
  FULLSCREEN_VERT, fullscreenTriangle, lightScreen, raysOptions,
  shaftMaterial, type RaysOptions,
} from "./rays";
import {
  RIBBON_CAPS, createRibbons, ribbonOptions, type RibbonOptions,
  type Ribbons,
} from "./ribbons";

export * from "./fog";
export * from "./rays";
export * from "./ribbons";

export type AtmosTier = "full" | "phone";
export interface AtmosWant {
  fog?: boolean | Partial<FogOptions>;
  rays?: boolean | Partial<RaysOptions>;
  ribbons?: boolean | Partial<RibbonOptions>;
}
export interface AtmosPlan {
  tier: AtmosTier;
  fog: FogOptions | null;
  rays: RaysOptions | null;
  ribbons: RibbonOptions | null;
  // What was asked for and left out for this device.
  dropped: Array<"rays">;
  // Reduced motion: the clock stands still.
  still: boolean;
  pixelRatio: number;
}

const part = <T extends object>(w: boolean | Partial<T> | undefined) =>
  w === undefined || w === false ? null : w === true ? {} : w;

export function planAtmos(env: Env, want: AtmosWant): AtmosPlan | null {
  if (!env.webgl || env.saveData) return null;
  const f = part(want.fog), r = part(want.rays), b = part(want.ribbons);
  if (!f && !r && !b) return null;
  const tier: AtmosTier = tierFor(env) === "phone" ? "phone" : "full";
  return {
    tier,
    fog: f ? fogOptions(f) : null,
    rays: r && tier === "full" ? raysOptions(r) : null,
    ribbons: b ? ribbonOptions(b, tier) : null,
    dropped: r && tier === "phone" ? ["rays"] : [],
    still: env.reducedMotion,
    pixelRatio: pixelRatioCap(env),
  };
}
export { RIBBON_CAPS };

const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColour, tDepth, tShafts;
uniform mat4 uInvVP;
uniform vec3 uCam, uShaftColour;
uniform float uFogOn, uShaftOn;
${FOG_GLSL}
varying vec2 vUv;
void main() {
  vec3 col = texture2D(tColour, vUv).rgb;
  float d = texture2D(tDepth, vUv).x;
  if (uFogOn > 0.5) {
    vec4 w = uInvVP * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
    vec3 ray = w.xyz / w.w - uCam;
    float dist = d >= 0.99999 ? uFogSky : min(length(ray), uFogSky);
    col = mix(col, uFogColour, fogAmount(uCam.y, normalize(ray).y, dist));
  }
  if (uShaftOn > 0.5) col += texture2D(tShafts, vUv).rgb * uShaftColour;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function compositeMaterial(plan: AtmosPlan): ShaderMaterial {
  const fog = plan.fog, rays = plan.rays;
  const num = (value: number) => ({ value });
  return new ShaderMaterial({
    uniforms: { tColour: { value: null }, tDepth: { value: null },
      tShafts: { value: null }, uInvVP: { value: new Matrix4() },
      uCam: { value: new Vector3() },
      uShaftColour: { value: new Vector3(...(rays?.colour ?? [0, 0, 0])) },
      uFogOn: num(fog ? 1 : 0), uShaftOn: num(rays ? 1 : 0),
      uFogColour: { value: new Vector3(...(fog?.colour ?? [0, 0, 0])) },
      uFogDensity: num(fog?.density ?? 0), uFogFalloff: num(fog?.falloff ?? 1),
      uFogBase: num(fog?.base ?? 0), uFogSky: num(fog?.skyDistance ?? 60) },
    vertexShader: FULLSCREEN_VERT, fragmentShader: COMPOSITE_FRAG,
    depthTest: false, depthWrite: false,
  });
}

export interface AtmosOptions {
  // Where the light is, for the shafts.
  light?: Vector3;
  // Wait for the GPU in each timed frame, so the meter shows real cost.
  syncTiming?: boolean;
}
export interface Atmos {
  plan: AtmosPlan;
  // Add this to the scene: it holds the ribbons.
  group: Group;
  meter: FrameMeter;
  render: (dt?: number) => void;
  setSize: (w: number, h: number) => void;
  setLight: (world: Vector3) => void;
  setTime: (t: number) => void;
  time: () => number;
  dispose: () => void;
}

// The targets, materials and screens one mount owns.
interface Rig {
  rt: WebGLRenderTarget;
  shaft: WebGLRenderTarget | null;
  sMat: ShaderMaterial | null;
  cMat: ShaderMaterial;
  sScene: Scene | null;
  cScene: Scene;
  tri: BufferGeometry;
}

function buildRig(plan: AtmosPlan): Rig {
  const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType,
    depthBuffer: true, depthTexture: new DepthTexture(4, 4) });
  const shaft = plan.rays ? new WebGLRenderTarget(4, 4,
    { type: HalfFloatType, depthBuffer: false }) : null;
  const sMat = plan.rays ? shaftMaterial(plan.rays) : null;
  const cMat = compositeMaterial(plan), tri = fullscreenTriangle();
  const screen = (m: ShaderMaterial) => {
    const mesh = new Mesh(tri, m); mesh.frustumCulled = false;
    const s = new Scene(); s.add(mesh); return s;
  };
  return { rt, shaft, sMat, cMat, tri, cScene: screen(cMat),
    sScene: sMat ? screen(sMat) : null };
}

function disposeRig(r: Rig) {
  r.rt.dispose(); r.rt.depthTexture?.dispose(); r.shaft?.dispose();
  r.sMat?.dispose(); r.cMat.dispose(); r.tri.dispose();
}

// Shafts into their small target; false when the light is behind.
function drawShafts(r: Rig, renderer: WebGLRenderer, camera: Camera,
  light: Vector3, flat: Camera): void {
  const l = lightScreen(camera, light);
  r.cMat.uniforms["uShaftOn"]!.value = r.sMat && l.visible ? 1 : 0;
  if (!r.sMat || !r.sScene || !r.shaft || !l.visible) return;
  r.sMat.uniforms["uLight"]!.value.set(l.u, l.v);
  r.sMat.uniforms["tDepth"]!.value = r.rt.depthTexture as Texture;
  renderer.setRenderTarget(r.shaft); renderer.render(r.sScene, flat);
}

function composite(r: Rig, renderer: WebGLRenderer, camera: Camera,
  flat: Camera): void {
  const u = r.cMat.uniforms;
  u["tColour"]!.value = r.rt.texture; u["tDepth"]!.value = r.rt.depthTexture;
  u["tShafts"]!.value = r.shaft?.texture ?? null;
  u["uInvVP"]!.value.multiplyMatrices(camera.projectionMatrix,
    camera.matrixWorldInverse).invert();
  u["uCam"]!.value.setFromMatrixPosition(camera.matrixWorld);
  renderer.setRenderTarget(null); renderer.render(r.cScene, flat);
}

// Reading one pixel makes the GPU finish, so a timed frame is honest.
function waitForGpu(renderer: WebGLRenderer): void {
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}

export function mountAtmos(renderer: WebGLRenderer, scene: Scene,
  camera: PerspectiveCamera, env: Env, want: AtmosWant,
  opts: AtmosOptions = {}): Atmos | null {
  const plan = planAtmos(env, want);
  if (!plan) return null;
  renderer.setPixelRatio(plan.pixelRatio);
  const rig = buildRig(plan), flat = new Camera();
  const ribbons = plan.ribbons ? createRibbons(plan.ribbons) : null;
  const group = new Group();
  if (ribbons) group.add(ribbons.mesh);
  const light = (opts.light ?? new Vector3(0, 6, -30)).clone();
  const meter = createFrameMeter(plan.tier);
  let clock = 0;
  const setTime = (t: number) => { clock = t; ribbons?.setTime(t); };
  return {
    plan, group, meter, setTime, time: () => clock,
    setLight: (w) => { light.copy(w); },
    render(dt = 1 / 60) {
      const t0 = performance.now();
      if (!plan.still) setTime(clock + dt);
      camera.updateMatrixWorld();
      renderer.setRenderTarget(rig.rt); renderer.render(scene, camera);
      drawShafts(rig, renderer, camera, light, flat);
      composite(rig, renderer, camera, flat);
      if (opts.syncTiming) waitForGpu(renderer);
      meter.record(performance.now() - t0);
    },
    setSize(w, h) {
      const px = new Vector2(w * plan.pixelRatio, h * plan.pixelRatio).floor();
      rig.rt.setSize(px.x, px.y);
      const k = plan.rays?.scale ?? 1;
      rig.shaft?.setSize(Math.max(1, Math.floor(px.x * k)),
        Math.max(1, Math.floor(px.y * k)));
    },
    dispose() { disposeRig(rig); ribbons?.dispose(); },
  };
}

// A frame-time meter, kept per tier, so a page and the proof can say
// what each tier of atmosphere costs. Plain numbers, no GPU needed.
export interface FrameReport {
  tier: string;
  frames: number;
  meanMs: number;
  medianMs: number;
  p95Ms: number;
  maxMs: number;
}
export interface FrameMeter {
  tier: string;
  record: (ms: number) => void;
  report: () => FrameReport;
  reset: () => void;
}

const at = (sorted: number[], q: number) =>
  sorted.length === 0 ? 0 :
    sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
const round = (v: number) => Math.round(v * 1000) / 1000;

// Keeps the last `keep` frames; bad numbers are ignored.
export function createFrameMeter(tier: string, keep = 600): FrameMeter {
  let samples: number[] = [];
  return {
    tier,
    record(ms) {
      if (!Number.isFinite(ms) || ms < 0) return;
      samples.push(ms);
      if (samples.length > keep) samples.shift();
    },
    report() {
      const s = [...samples].sort((a, b) => a - b);
      const sum = s.reduce((a, b) => a + b, 0);
      return { tier, frames: s.length,
        meanMs: round(s.length ? sum / s.length : 0),
        medianMs: round(at(s, 0.5)), p95Ms: round(at(s, 0.95)),
        maxMs: round(s[s.length - 1] ?? 0) };
    },
    reset() { samples = []; },
  };
}

// A strand field for a hero or a section: hair, fur or grass that
// leans in the wind and parts under the pointer. A phone gets fewer and
// shorter strands; reduced motion gets one settled frame and no loop;
// no WebGL or a data saver gives no mount at all, so the page keeps its
// poster. The caps are per tier, whatever the page asks for.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { pixelRatioCap, type Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import { createRibbon, placeCamera, pointerWorld, surfaceMesh }
  from "./render";
import { createStrands, type Pointer, type StrandOptions, type Strands,
  type Surface, type Wind } from "./verlet";

export * from "./verlet";
export { createRibbon, pointerWorld, placeCamera, surfaceMesh }
  from "./render";

export const STRAND_CAP = { full: 3000, phone: 800 } as const;
export const POINT_CAP = { full: 10, phone: 6 } as const;
export type StrandsForm = "full" | "phone" | "still";

export interface StrandsWant {
  count?: number;
  points?: number;
  length?: number;
  width?: number;
  surface?: Surface;
  root?: string;       // colour at the root, a hex string
  tip?: string;
  wind?: Partial<Wind>;
  seed?: number;
}
export interface StrandsPlan {
  form: StrandsForm;
  tier: "full" | "phone";
  count: number;
  points: number;
  length: number;
  width: number;
  surface: Surface;
  iterations: number;
  root: string;
  tip: string;
  wind: Wind;
  seed: number;
  pixelRatio: number;
}

// The most a tier may draw, whatever was asked for.
export function capStrands(tier: "full" | "phone", want: StrandsWant = {}) {
  const clamp = (v: number | undefined, top: number, low: number) =>
    Math.max(low, Math.min(top, Math.round(v ?? top)));
  return { count: clamp(want.count, STRAND_CAP[tier], 1),
    points: clamp(want.points, POINT_CAP[tier], 2) };
}

// Pure choice of how a page shows the field; null means keep the poster.
export function planStrands(env: Env, want: StrandsWant = {}):
  StrandsPlan | null {
  if (!env.webgl || env.saveData) return null;
  const tier = tierFor(env) === "phone" ? "phone" : "full";
  const surface = want.surface ?? { kind: "dome", radius: 1.5 };
  return {
    form: env.reducedMotion ? "still" : tier, tier,
    ...capStrands(tier, want),
    length: want.length ?? 0.7, width: want.width ?? 0.012,
    surface, iterations: tier === "phone" ? 3 : 5,
    root: want.root ?? "#3a1f14", tip: want.tip ?? "#c98a4b",
    wind: { x: 1, z: 0.4, strength: 5, ...want.wind },
    seed: want.seed ?? 20261220,
    pixelRatio: Math.min(pixelRatioCap(env), 1.5),
  };
}

const physics = (p: StrandsPlan): StrandOptions => ({
  count: p.count, points: p.points, length: p.length, surface: p.surface,
  seed: p.seed, iterations: p.iterations, stiffness: 55, damping: 0.97,
  gravity: 2,
});

export interface StrandsHandle {
  form: StrandsForm;
  plan: StrandsPlan;
  field: Strands;
  frames: () => number;
  lengthError: () => number;
  dispose: () => void;
}

function makeRenderer(host: HTMLElement, plan: StrandsPlan):
  WebGLRenderer | null {
  const canvas = host.ownerDocument.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  try {
    const r = new WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(plan.pixelRatio); host.append(canvas);
    return r;
  } catch { return null; }
}

export function mountStrands(host: HTMLElement, env: Env,
  want: StrandsWant = {}): StrandsHandle | null {
  const plan = planStrands(env, want);
  if (!plan) return null;
  const renderer = makeRenderer(host, plan);
  if (!renderer) return null;
  host.style.position ||= "relative";
  host.dataset["strands"] = plan.form;
  host.dataset["strandsCount"] = String(plan.count);
  return live(host, renderer, plan);
}

function live(host: HTMLElement, renderer: WebGLRenderer,
  plan: StrandsPlan): StrandsHandle {
  const field = createStrands(physics(plan)), scene = new Scene();
  const ribbon = createRibbon(field, plan), camera = new PerspectiveCamera(
    38, 1.6, 0.1, 50);
  const skin = surfaceMesh(plan.surface, plan.root);
  scene.add(skin, ribbon.mesh); placeCamera(camera, plan.surface);
  const size = () => {
    const b = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, b.width), Math.max(1, b.height), false);
    camera.aspect = Math.max(1, b.width) / Math.max(1, b.height);
    camera.updateProjectionMatrix();
  };
  size();
  let frames = 0;
  const draw = () => { ribbon.update(field); renderer.render(scene, camera);
    frames++; };
  const ptr = pointerState(plan);
  const off = plan.form === "still" ? settle(field, plan, ptr, draw) :
    run(host, field, plan, ptr, camera, draw, size);
  return { form: plan.form, plan, field, frames: () => frames,
    lengthError: () => field.maxLengthError(),
    dispose() {
      off(); ribbon.dispose(); skin.geometry.dispose();
      (skin.material as { dispose: () => void }).dispose();
      renderer.dispose(); renderer.forceContextLoss?.();
      renderer.domElement.remove();
    } };
}

const pointerState = (p: StrandsPlan): Pointer => {
  const r = p.surface.kind === "dome" ? p.surface.radius :
    Math.max(p.surface.width, p.surface.depth) / 2;
  return { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, radius: r * 0.55,
    strength: 420, push: 30, active: false };
};

// Reduced motion: let the wind lean the strands, draw once, stop.
function settle(field: Strands, plan: StrandsPlan, ptr: Pointer,
  draw: () => void): () => void {
  for (let i = 0; i < 150; i++) field.step(plan.wind, ptr);
  draw();
  return () => {};
}

function run(host: HTMLElement, field: Strands, plan: StrandsPlan,
  ptr: Pointer, camera: PerspectiveCamera, draw: () => void,
  size: () => void): () => void {
  let raf = 0, seen = true, gone = false, last = 0;
  const tick = (t: number) => {
    raf = nextFrame(tick);
    if (!seen || gone) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000 || 0.016);
    last = t; field.advance(dt, plan.wind, ptr); draw();
  };
  const io = new IntersectionObserver((es) => {
    seen = es.some((e) => e.isIntersecting); });
  const ro = new ResizeObserver(size);
  const stopPointer = trackPointer(host, plan, camera, ptr);
  io.observe(host); ro.observe(host); raf = nextFrame(tick);
  return () => {
    gone = true; stopFrame(raf); io.disconnect(); ro.disconnect();
    stopPointer();
  };
}

// The pointer in the world, with the speed it moved at.
function trackPointer(host: HTMLElement, plan: StrandsPlan,
  camera: PerspectiveCamera, ptr: Pointer): () => void {
  const at = new Vector3(); let lastT = 0;
  const move = (e: PointerEvent) => {
    const b = host.getBoundingClientRect();
    const w = pointerWorld(plan.surface, camera,
      ((e.clientX - b.left) / b.width) * 2 - 1,
      1 - ((e.clientY - b.top) / b.height) * 2, plan.length * 0.4);
    ptr.active = !!w;
    if (!w) return;
    const dt = Math.max(0.008, (e.timeStamp - lastT) / 1000);
    if (lastT && dt < 0.25) {
      ptr.vx = clampV((w.x - at.x) / dt);
      ptr.vy = clampV((w.y - at.y) / dt);
      ptr.vz = clampV((w.z - at.z) / dt);
    }
    at.copy(w); lastT = e.timeStamp;
    ptr.x = w.x; ptr.y = w.y; ptr.z = w.z;
  };
  const leave = () => { ptr.active = false; lastT = 0; };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  host.addEventListener("pointercancel", leave);
  return () => {
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
    host.removeEventListener("pointercancel", leave);
  };
}

const clampV = (v: number) => Math.max(-14, Math.min(14, v));

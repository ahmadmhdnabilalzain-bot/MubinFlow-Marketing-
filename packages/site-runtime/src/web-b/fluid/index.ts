// Fluid under the pointer: a stable-fluids field that the cursor stirs
// and a section shows as ink. It needs WebGL2 and a renderable half-
// float target; when either is missing (or a data saver is on) the
// section keeps the existing `fluid-gradient` shader, so a page never
// shows a hole. Reduced motion gets one still frame. The grid is capped
// so a big screen cannot ask for a huge field.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { WebGLRenderer } from "three";
import { pixelRatioCap, type Env } from "../../capabilities";
import { fluidGradient } from "../../shaders/fluid-gradient";
import { tierFor } from "../../shaders/fallback";
import { mountPass, type PassHandle } from "../../shaders/pass";
import { createSolver, type Solver } from "./solver";

export * from "./glsl";
export { createSolver, type Solver, type SolverOptions } from "./solver";

export const GRID_CAP = { full: { sim: 192, dye: 768 },
  phone: { sim: 96, dye: 384 } } as const;
export interface FluidCaps { webgl2: boolean; halfFloat: boolean }
export type FluidMode = "live" | "still" | "fallback";
export interface FluidPlan {
  mode: FluidMode;
  reason: string;
  tier: "full" | "phone";
  sim: number;
  dye: number;
  iterations: number;
  pixelRatio: number;
}
export interface FluidWant { sim?: number; dye?: number }

// The grid a tier may use, whatever was asked for.
export function capGrid(tier: "full" | "phone", want: FluidWant = {}) {
  const c = GRID_CAP[tier];
  const clamp = (v: number | undefined, top: number) =>
    Math.max(16, Math.min(top, Math.round(v ?? top)));
  return { sim: clamp(want.sim, c.sim), dye: clamp(want.dye, c.dye) };
}

// Pure choice of how a section shows the fluid. `caps` is null when no
// GL context could be made at all.
export function planFluid(env: Env, caps: FluidCaps | null,
  want: FluidWant = {}): FluidPlan {
  const tier = tierFor(env), g = capGrid(tier, want);
  const base = { tier, ...g, iterations: tier === "phone" ? 12 : 20,
    pixelRatio: Math.min(pixelRatioCap(env), 1.5) };
  const no = (reason: string): FluidPlan => ({ ...base, mode: "fallback",
    reason });
  if (!env.webgl) return no("no WebGL");
  if (env.saveData) return no("data saver");
  if (!caps || !caps.webgl2) return no("no WebGL2");
  if (!caps.halfFloat) return no("no half-float render target");
  return { ...base, mode: env.reducedMotion ? "still" : "live",
    reason: env.reducedMotion ? "reduced motion" : "ready" };
}

export interface FluidHandle {
  plan: FluidPlan;
  frames: () => number;
  solver: () => Solver | null;
  fallback: () => PassHandle<string> | null;
  stir: (x: number, y: number, dx: number, dy: number) => void;
  stop: () => void;
}
export interface FluidOptions extends FluidWant {
  ink?: string;            // ink colour, a hex string
  base?: string;           // the section's own background
  force?: number;          // how hard the pointer pushes
}

const rgb = (hex: string): number[] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
};

function makeRenderer(host: HTMLElement): WebGLRenderer | null {
  const canvas = host.ownerDocument.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  try {
    const r = new WebGLRenderer({ canvas, antialias: false });
    host.append(canvas);
    return r;
  } catch { return null; }
}
const capsOf = (r: WebGLRenderer): FluidCaps => ({
  webgl2: r.capabilities.isWebGL2,
  halfFloat: r.extensions.has("EXT_color_buffer_float") ||
    r.extensions.has("EXT_color_buffer_half_float"),
});

export function mountFluid(host: HTMLElement, env: Env,
  o: FluidOptions = {}): FluidHandle {
  host.style.position ||= "relative";
  const ink = rgb(o.ink ?? "#7a5cff"), base = rgb(o.base ?? "#0b1020");
  const pre = planFluid(env, null, o);
  const renderer = pre.mode === "fallback" && !env.webgl ? null :
    makeRenderer(host);
  const plan = renderer ? planFluid(env, capsOf(renderer), o) : pre;
  host.dataset["fluid"] = plan.mode;
  host.dataset["fluidWhy"] = plan.reason;
  if (plan.mode === "fallback" || !renderer) {
    renderer?.domElement.remove(); renderer?.dispose();
    renderer?.forceContextLoss?.();
    const pass = mountPass<string>(host, fluidGradient as never, env);
    return { plan, frames: () => pass?.frames() ?? 0, solver: () => null,
      fallback: () => pass, stir: () => {}, stop: () => pass?.stop() };
  }
  return live(host, renderer, plan, env, { ink, base,
    force: o.force ?? 1 });
}

function live(host: HTMLElement, renderer: WebGLRenderer, plan: FluidPlan,
  env: Env, k: { ink: number[]; base: number[]; force: number }):
  FluidHandle {
  const box = () => host.getBoundingClientRect();
  const aspect = Math.max(0.25, box().width / Math.max(1, box().height) ||
    1.6);
  renderer.setPixelRatio(plan.pixelRatio);
  renderer.setSize(Math.max(1, box().width), Math.max(1, box().height),
    false);
  const solver = createSolver(renderer, { sim: plan.sim, dye: plan.dye,
    iterations: plan.iterations, aspect });
  let frames = 0, raf = 0, seen = true, gone = false, last = 0;
  const show = () => solver.display(null, k.ink, k.base, 1.6);
  const stir = (x: number, y: number, dx: number, dy: number) => {
    solver.splat(x, y, dx * 60 * k.force, dy * 60 * k.force, 0.5);
  };
  if (plan.mode === "still") {
    for (const [x, y, a] of [[0.3, 0.5, 0], [0.6, 0.45, 3]] as const) {
      stir(x, y, Math.cos(a) * 0.4, Math.sin(a) * 0.4);
      for (let i = 0; i < 24; i++) solver.step(1 / 30);
    }
    show(); frames = 1;
  }
  const tick = (t: number) => {
    raf = nextFrame(tick);
    if (!seen || gone) return;
    const dt = Math.min(0.033, (t - (last || t)) / 1000 || 0.016);
    last = t; solver.step(dt); show(); frames++;
  };
  let io: IntersectionObserver | null = null, move: ((e: PointerEvent) =>
    void) | null = null;
  if (plan.mode === "live") {
    let px = -1, py = -1;
    move = (e) => {
      const b = box(), x = (e.clientX - b.left) / b.width;
      const y = 1 - (e.clientY - b.top) / b.height;
      if (px >= 0) stir(x, y, x - px, y - py);
      px = x; py = y;
    };
    host.addEventListener("pointermove", move);
    io = new IntersectionObserver((es) => { seen = es.some((e) =>
      e.isIntersecting); });
    io.observe(host);
    raf = nextFrame(tick);
  }
  const ro = new ResizeObserver(() => {
    const { width, height } = box();
    if (gone || width < 1 || height < 1) return;
    renderer.setSize(width, height, false);
    if (plan.mode === "still") show();
  });
  ro.observe(host);
  return { plan, frames: () => frames, solver: () => solver,
    fallback: () => null, stir, stop() {
      gone = true; stopFrame(raf); io?.disconnect();
      if (move) host.removeEventListener("pointermove", move);
      ro.disconnect(); solver.dispose(); renderer.dispose();
      renderer.forceContextLoss?.(); renderer.domElement.remove();
    } };
}

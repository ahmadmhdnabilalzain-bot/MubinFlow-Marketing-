// Page script for the web-b fluid browser test. Real three.js on a real
// (software) GPU, through our own createSolver and mountFluid.
import { WebGLRenderer } from "three";
import { createSolver, mountFluid, type FluidHandle } from "../src/web-b/fluid";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1024, dpr: 1 };
let mounted: FluidHandle | null = null;

function solver(sim = 64) {
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({ canvas });
  renderer.setSize(64, 64, false);
  return { renderer, s: createSolver(renderer, { sim, dye: sim,
    iterations: 40, aspect: 1 }) };
}
function host(w = 640, h = 360): HTMLElement {
  const el = document.createElement("div");
  el.id = "stage";
  el.style.cssText = `position:relative;width:${w}px;height:${h}px;` +
    "background:#0b1020";
  document.body.replaceChildren(el);
  return el;
}

const API = {
  async project() {
    const { s } = solver();
    s.splat(0.5, 0.5, 40, 25, 0.4);
    const before = s.divergence();
    s.step(1 / 60);
    const after = s.divergence();
    return { before, after, steps: [...s.stepsRun] };
  },
  async advect() {
    const { s } = solver();
    s.splat(0.25, 0.5, 150, 0, 0.8);
    const a = s.dyeMass();
    for (let i = 0; i < 40; i++) s.step(1 / 60);
    const b = s.dyeMass();
    return { x0: a.x, x1: b.x, m0: a.sum, m1: b.sum };
  },
  async mount(reduced: boolean) {
    mounted?.stop();
    const el = host();
    mounted = mountFluid(el, { ...DESK, reducedMotion: reduced },
      { ink: "#7a5cff", base: "#0b1020" });
    return { mode: el.dataset["fluid"], why: el.dataset["fluidWhy"],
      plan: mounted.plan };
  },
  async mountNoExt() {
    mounted?.stop();
    const proto = WebGL2RenderingContext.prototype;
    const real = proto.getExtension as (n: string) => unknown;
    (proto as unknown as { getExtension: unknown }).getExtension =
      function (this: WebGL2RenderingContext, n: string) {
        return /color_buffer/.test(n) ? null : real.call(this, n);
      };
    const el = host();
    try { mounted = mountFluid(el, DESK); } finally {
      (proto as unknown as { getExtension: unknown }).getExtension = real;
    }
    return { mode: el.dataset["fluid"], why: el.dataset["fluidWhy"],
      shader: el.dataset["shader"], canvases: el.querySelectorAll("canvas")
        .length, bg: el.style.background.slice(0, 16) };
  },
  frames: () => mounted?.frames() ?? -1,
  solverCells: () => mounted?.solver() ? 1 : 0,
};
(window as unknown as { __fl: typeof API }).__fl = API;

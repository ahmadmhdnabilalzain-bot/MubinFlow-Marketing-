// Mounting an extra shader on a canvas, with the library's rules: no
// WebGL2 -> the CSS gradient; reduced motion or a low-power hint -> one
// still frame, no loop; a slow frame budget -> the still frame, loop
// stopped; a hidden tab or a canvas off screen -> no drawing.
import {
  nextFrame, stopFrame, share,
} from "../../../tools/lib/governor.mjs";
import { FrameBudget, choose, cssGradient, readHints, type Hints }
  from "@payroll/marketing-site-shaders";
import type { MarketingMountOptions, MarketingMounted,
  MarketingShaderMode, MarketingShaderSettings }
  from "@payroll/marketing-shader-library";
import { extraRenderer, extraShaderDefaults, extraShaderNormalise }
  from "./adapt";
import { extraShaderById } from "./shaders";

/** Device pixels per CSS pixel: the block's ceiling, never above 2. */
export const pixelRatio = (maxDpr: number): number =>
  Math.min(maxDpr, globalThis.devicePixelRatio || 1, 2) * share();

function size(canvas: HTMLCanvasElement, maxDpr: number): void {
  const dpr = pixelRatio(maxDpr);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}

export function extraMountShader(canvas: HTMLCanvasElement, id: string,
  opts: MarketingMountOptions = {}): MarketingMounted {
  const def = extraShaderById(id);
  let s: MarketingShaderSettings = extraShaderNormalise(id,
    opts.settings ?? extraShaderDefaults(id));
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  const hints: Hints = { ...readHints(globalThis as never, gl !== null),
    ...opts.hints, webgl: gl !== null && opts.hints?.webgl !== false };
  const choice = choose(hints);
  const state = { mode: "shader" as MarketingShaderMode,
    reason: choice.reason as string | null, frames: 0 };
  let raf = 0, stopped = false;
  const budget = new FrameBudget(opts.budget);
  const gradient = (): void => {
    canvas.style.background = cssGradient(def.colours);
    state.mode = "gradient";
  };
  const flat = (): MarketingMounted => {
    gradient();
    return { get mode() { return state.mode; },
      get reason() { return state.reason; }, frames: 0,
      update: () => undefined, stop: () => undefined,
      dispose: () => undefined };
  };
  if (!gl || choice.reason === "no-webgl") return flat();
  let r: ReturnType<typeof extraRenderer>;
  try { r = extraRenderer(gl, def); }
  catch { state.reason = "shader-failed"; return flat(); }
  const lost = (e: Event): void => {
    e.preventDefault(); stopped = true; stopFrame(raf);
    state.reason = "context-lost"; gradient();
  };
  canvas.addEventListener("webglcontextlost", lost);
  const paint = (t: number): void => {
    size(canvas, Number(s["maxDpr"]));
    r.draw(t, s);
    state.frames++;
  };
  const still = (): void => { paint(def.stillAt); state.mode = "still"; };
  const tick = (now: number): void => {
    if (stopped) return;
    paint(s["paused"] ? Number(s["time"]) : now / 1000);
    if (s["budget"] && budget.frame(now) === "tripped") {
      state.reason = "slow"; still(); return;
    }
    raf = nextFrame(tick);
  };
  let inView = true;
  const onVisible = (): void => {
    const hidden = document.visibilityState === "hidden" || !inView;
    budget.setHidden(hidden);
    stopFrame(raf);
    if (!hidden && state.mode === "shader" && !stopped)
      raf = nextFrame(tick);
  };
  const watch = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((es) => {
      const next = es[es.length - 1]?.isIntersecting ?? inView;
      if (next !== inView) { inView = next; onVisible(); }
    }) : null;
  const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  const turned = (): void => {
    if (!calm?.matches || stopped || state.mode !== "shader") return;
    stopFrame(raf); state.reason = "reduced-motion"; still();
  };
  if (choice.mode === "static") still();
  else {
    calm?.addEventListener?.("change", turned);
    document.addEventListener("visibilitychange", onVisible);
    watch?.observe(canvas);
    raf = nextFrame(tick);
  }
  return {
    get mode() { return state.mode; },
    get reason() { return state.reason; },
    get frames() { return state.frames; },
    update(next) { s = extraShaderNormalise(id, next);
      if (state.mode === "still") still(); },
    stop() { stopped = true; stopFrame(raf);
      document.removeEventListener("visibilitychange", onVisible);
      watch?.disconnect();
      calm?.removeEventListener?.("change", turned); },
    dispose() {
      this.stop();
      canvas.removeEventListener("webglcontextlost", lost);
      r.dispose();
    },
  };
}

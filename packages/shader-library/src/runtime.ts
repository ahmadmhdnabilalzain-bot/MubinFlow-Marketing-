// Mounting a shader on a canvas: runs it, or shows a picture instead.
// Rules (the same as site-shaders): no WebGL2 -> the CSS gradient;
// reduced motion or a low-power hint -> one still frame, no loop; the
// frame budget trips when frames run long -> the still frame, loop
// stopped; a hidden tab or off-screen canvas -> no drawing.
import {
  nextFrame, stopFrame, share,
} from "../../../tools/lib/governor.mjs";
import { FrameBudget, choose, cssGradient, readHints,
  type BudgetOptions, type Hints } from "@payroll/marketing-site-shaders";
import { marketingRenderer } from "./render";
import { marketingShaderById } from "./shaders";
import { marketingShaderDefaults, marketingShaderNormalise,
  marketingShaderSchema } from "./schema";
import type { MarketingShaderSettings } from "./types";
import { createPointerFeed, type PointerFeed, type PointerMode }
  from "./pointer";

export type MarketingShaderMode = "shader" | "still" | "gradient";
export type MarketingMountOptions = {
  settings?: unknown;
  /** Hints for tests; otherwise read from the window. */
  hints?: Partial<Hints>;
  /** Frame-budget limits; the defaults suit a page background. */
  budget?: BudgetOptions;
  /** Lean toward the pointer: off, follow it, or hold its last place.
   * Never with a still frame (reduced motion, low power). */
  pointer?: PointerMode;
};
export type MarketingMounted = {
  readonly mode: MarketingShaderMode;
  readonly reason: string | null;
  readonly frames: number;
  update: (settings: unknown) => void;
  /** Stops the loop; the last picture stays. */
  stop: () => void;
  /** Stops, lets go of the listeners and frees the GL objects. */
  dispose: () => void;
};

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

/** Calls `onLost` when the browser takes the WebGL context away. */
function watchContextLoss(canvas: HTMLCanvasElement,
  onLost: () => void): () => void {
  const h = (e: Event): void => { e.preventDefault(); onLost(); };
  canvas.addEventListener("webglcontextlost", h);
  return () => canvas.removeEventListener("webglcontextlost", h);
}

export function marketingMountShader(canvas: HTMLCanvasElement,
  id: string, opts: MarketingMountOptions = {}): MarketingMounted {
  const def = marketingShaderById(id);
  const schema = marketingShaderSchema(def);
  let s: MarketingShaderSettings = marketingShaderNormalise(
    schema, opts.settings ?? marketingShaderDefaults(schema));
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
  let r: ReturnType<typeof marketingRenderer>;
  try { r = marketingRenderer(gl, def); }
  catch { state.reason = "shader-failed"; return flat(); }
  const unwatch = watchContextLoss(canvas, () => {
    stopped = true; stopFrame(raf);
    state.reason = "context-lost"; gradient();
  });
  let feed: PointerFeed | null = null;
  const paint = (t: number, now?: number): void => {
    size(canvas, Number(s["maxDpr"]));
    r.draw(t, s, feed && now !== undefined ? feed.sample(now) : undefined);
    state.frames++;
  };
  const still = (): void => { paint(def.stillAt); state.mode = "still"; };
  const tick = (now: number): void => {
    if (stopped) return;
    if (s["paused"]) paint(Number(s["time"]), now);
    else paint(now / 1000, now);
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
    const host = canvas.parentElement;
    if (host && opts.pointer && opts.pointer !== "off")
      feed = createPointerFeed(host,
        () => canvas.getBoundingClientRect(), opts.pointer);
    document.addEventListener("visibilitychange", onVisible);
    watch?.observe(canvas);
    raf = nextFrame(tick);
  }
  const stop = (): void => {
    stopped = true; stopFrame(raf);
    document.removeEventListener("visibilitychange", onVisible);
    watch?.disconnect();
    calm?.removeEventListener?.("change", turned);
    feed?.dispose(); feed = null;
  };
  return {
    get mode() { return state.mode; },
    get reason() { return state.reason; },
    get frames() { return state.frames; },
    update(next) { s = marketingShaderNormalise(schema, next);
      if (state.mode === "still") still(); },
    stop,
    dispose() { stop(); unwatch(); r.dispose(); },
  };
}

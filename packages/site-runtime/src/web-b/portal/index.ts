// A portal: a frame on the page that shows a second scene inside it,
// then grows with the scroll until the second scene is the page.
// Full form: one renderer, a stencil buffer, both scenes drawn into
// it. Phone form: no stencil; the second scene goes to a small render
// target shown in the same rounded frame (a card). Reduced motion
// draws one frame at rest; with no WebGL, data saver or low memory
// the poster in the HTML stays. Right-to-left mirrors the frame.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import type * as T from "three";
import { isRtl, type Env } from "../../capabilities";

import {
  chooseForm, FrameMeter, nextStep, qualityFor, type Form,
} from "../../scenes/form";
import type { Block } from "../../scenes/mount";
import {
  applyStencilTest, createMask, drawCard, drawStencil, hasStencil,
  type DrawCounts, type PortalLayer,
} from "./mask";
import {
  frameAt, isFilled, portalProgress, type FrameSpec, type TransitionOptions,
} from "./transition";

export * from "./mask";
export * from "./transition";

export interface PortalPlan {
  form: Form; reason: string;
  stencil: boolean;         // a stencil buffer is asked for
  card: boolean;            // the inner scene goes through a render target
  cardScale: number;        // render target size, share of the canvas
  loop: boolean;            // drawn every frame, else once
  pixelRatio: number;
}

// What this visitor gets. Phones draw a card (no stencil, a smaller
// picture); reduced motion draws once at rest; the rest get the full
// stencil portal.
export function planPortal(env: Env): PortalPlan {
  const { form, reason } = chooseForm(env);
  const q = qualityFor(form, env);
  const base = { form, reason, pixelRatio: q.dpr };
  if (form === "static") {
    return { ...base, stencil: false, card: false, cardScale: 0, loop: false };
  }
  if (form === "phone") {
    return { ...base, stencil: false, card: true, cardScale: 0.5, loop: true };
  }
  return { ...base, stencil: true, card: false, cardScale: 0,
    loop: form === "full" };
}

export type LayerBuilder = (THREE: typeof T,
  ctx: { rtl: boolean; form: Form }) => PortalLayer | Promise<PortalLayer>;
export interface PortalOptions extends TransitionOptions {
  outer: LayerBuilder; inner: LayerBuilder;
  innerColour?: string;     // the frame's fill under the inner scene
  mode?: "pin" | "pass";    // how scroll maps to progress, default pin
  section?: HTMLElement;    // the tall element measured; default the block
}
export interface PortalStats extends DrawCounts {
  frames: number; renderers: number; cardPixels: number;
}
export interface PortalBlock extends Block {
  stats: () => PortalStats; frame: () => FrameSpec | null;
  progress: () => number;
}

interface Live {
  form: Form; reason: string; frames: number; gone: boolean;
  visible: boolean; dpr: number; steps: number; progress: number;
  frame: FrameSpec | null; cardPixels: number;
}

const read = (el: HTMLElement, o: PortalOptions): number => {
  const r = (o.section ?? el).getBoundingClientRect();
  return portalProgress(r.top, r.height,
    el.ownerDocument.defaultView?.innerHeight ?? 1, o.mode ?? "pin");
};

export function mountPortal(el: HTMLElement, env: Env,
  o: PortalOptions): PortalBlock {
  const plan = planPortal(env);
  const st: Live = { form: plan.form, reason: plan.reason, frames: 0,
    gone: false, visible: false, dpr: 0, steps: 0, progress: 0,
    frame: null, cardPixels: 0 };
  const n: DrawCounts = { outer: 0, inner: 0, mask: 0 };
  const q = qualityFor(plan.form, env);
  const meter = new FrameMeter(q.budgetMs);
  el.dataset["block"] = "portal";
  el.dataset["form"] = st.form;
  let cleanup: Array<() => void> = [];
  const fallBack = (why: string) => {
    cleanup.forEach((f) => f());
    cleanup = [];
    el.querySelector("canvas[data-block]")?.remove();
    st.form = "static"; st.reason = why;
    el.dataset["form"] = "static"; el.dataset["why"] = why;
  };
  const ready = plan.form === "static" ? Promise.resolve() :
    boot(el, env, o, plan, st, n, meter, () => fallBack("slow")).then(
      (c) => { if (st.gone) c(); else cleanup.push(c); },
      (e: Error) => fallBack(`failed: ${e.message}`));
  return {
    form: () => st.form, reason: () => st.reason, frames: () => st.frames,
    frameMs: () => meter.average(), budgetMs: () => q.budgetMs,
    dpr: () => st.dpr, steps: () => st.steps, ready: () => ready,
    stats: () => ({ ...n, frames: st.frames, cardPixels: st.cardPixels,
      renderers: el.querySelectorAll("canvas[data-block]").length }),
    frame: () => st.frame, progress: () => st.progress,
    dispose: () => { st.gone = true; cleanup.forEach((f) => f());
      cleanup = []; },
  };
}

async function boot(el: HTMLElement, env: Env, o: PortalOptions,
  plan: PortalPlan, st: Live, n: DrawCounts, meter: FrameMeter,
  slow: () => void): Promise<() => void> {
  const { threeOf } = await import("../../three-kit");
  const THREE = threeOf<typeof T>();
  const canvas = el.ownerDocument.createElement("canvas");
  canvas.dataset["block"] = "canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%";
  el.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true,
    stencil: plan.stencil, antialias: plan.form === "full",
    powerPreference: "low-power" });
  try {
    if (plan.stencil && !hasStencil(renderer)) {
      throw new Error("no stencil buffer");
    }
    return await start(THREE, renderer, canvas, el, env, o, plan, st, n,
      meter, slow);
  } catch (e) {
    renderer.dispose();
    renderer.forceContextLoss?.();
    canvas.remove();
    throw e;
  }
}

async function start(THREE: typeof T, renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement, el: HTMLElement, env: Env, o: PortalOptions,
  plan: PortalPlan, st: Live, n: DrawCounts, meter: FrameMeter,
  slow: () => void): Promise<() => void> {
  renderer.autoClear = false;
  st.dpr = plan.pixelRatio;
  renderer.setPixelRatio(st.dpr);
  const rtl = isRtl(el), ctx = { rtl, form: plan.form };
  const [outer, inner] = await Promise.all([o.outer(THREE, ctx),
    o.inner(THREE, ctx)]);
  const base = o.innerColour ?? "#0b1220";
  const mask = createMask(THREE, base, plan.card);
  // The card form has no mask fill under the picture, so the inner
  // scene carries its own base colour (the stencil form fills it).
  if (plan.card && !inner.scene.background) {
    inner.scene.background = new THREE.Color(base);
  }
  const undo = plan.stencil ? applyStencilTest(THREE, inner.scene) : null;
  const card = plan.card ? new THREE.WebGLRenderTarget(1, 1) : null;
  if (card) mask.setMap(card.texture);
  const layers = { outer, inner, mask, card };
  const draw = (t: number) => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    st.progress = plan.loop ? read(el, o) : 0;
    st.frame = frameAt(st.progress, rtl, o);
    mask.set(st.frame, w, h);
    outer.update?.(t, st.progress);
    inner.update?.(t, st.progress);
    const filled = isFilled(st.progress, o);
    (plan.card ? drawCard : drawStencil)(renderer, layers, filled, n);
    el.dataset["portal"] = st.progress.toFixed(3);
  };
  const fit = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    if (card) {
      st.cardPixels = Math.max(1, Math.floor(w * st.dpr * plan.cardScale));
      card.setSize(st.cardPixels, Math.max(1, Math.floor(h * st.dpr *
        plan.cardScale)));
    }
    outer.resize?.(w, h); inner.resize?.(w, h);
    if (!plan.loop) draw(0);
  };
  fit();
  const stop = loop(el, canvas, plan, st, meter, draw, fit, renderer, slow);
  el.dataset["ready"] = "true";
  return () => {
    stop(); undo?.(); mask.dispose(); card?.dispose();
    outer.dispose?.(); inner.dispose?.();
    renderer.dispose(); renderer.forceContextLoss?.();
    canvas.remove();
  };
}

// The loop: visible and awake only; the quality steps down when the
// frame meter says so; a lost context leaves the poster.
function loop(el: HTMLElement, canvas: HTMLCanvasElement, plan: PortalPlan,
  st: Live, meter: FrameMeter, draw: (t: number) => void, fit: () => void,
  renderer: T.WebGLRenderer, slow: () => void): () => void {
  let raf = 0;
  const tick = (now: number) => {
    const t0 = performance.now();
    draw(now / 1000);
    meter.record(performance.now() - t0);
    st.frames++;
    const step = nextStep(st.dpr, meter.over());
    if (step) {
      st.steps++; meter.reset();
      if (step === "static") return slow();
      st.dpr = step.dpr; renderer.setPixelRatio(st.dpr); fit();
    }
    raf = nextFrame(tick);
  };
  const halt = () => { stopFrame(raf); raf = 0; };
  const go = () => {
    if (!raf && plan.loop) raf = nextFrame(tick);
  };
  const io = new IntersectionObserver((es) => {
    st.visible = es.some((e) => e.isIntersecting);
    if (st.visible) go(); else halt();
  });
  io.observe(el);
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  const doc = el.ownerDocument;
  const vis = () => (doc.hidden ? halt() : st.visible && go());
  doc.addEventListener("visibilitychange", vis);
  const lost = (e: Event) => { e.preventDefault(); halt();
    el.dataset["form"] = "static"; st.form = "static"; };
  canvas.addEventListener("webglcontextlost", lost);
  return () => { halt(); io.disconnect(); ro.disconnect();
    doc.removeEventListener("visibilitychange", vis);
    canvas.removeEventListener("webglcontextlost", lost); };
}

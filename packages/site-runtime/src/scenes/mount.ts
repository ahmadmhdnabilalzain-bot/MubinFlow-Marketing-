// One mount function for every scene block. It owns the canvas, the
// renderer, the loop, visibility, resize, context loss and disposal;
// a block only says what to build and how to draw one frame.
import {
  nextFrame, stopFrame,
} from "../../../../tools/lib/governor.mjs";
import type * as T from "three";
import { isRtl, type Env } from "../capabilities";

import { chooseForm, FrameMeter, nextStep, qualityFor, type Form, type Quality }
  from "./form";

export interface Ctx {
  THREE: typeof T; renderer: T.WebGLRenderer; canvas: HTMLCanvasElement;
  el: HTMLElement; env: Env; form: Form; quality: Quality; rtl: boolean;
  size: () => { w: number; h: number };
}
export interface Frame { t: number; dt: number }
export interface Built {
  draw: (f: Frame) => void;
  resize?: (w: number, h: number) => void;
  dispose: () => void;
}
export type Builder<O> = (ctx: Ctx, o: O) => Promise<Built>;
export interface Block {
  form: () => Form; reason: () => string; frames: () => number;
  frameMs: () => number; budgetMs: () => number; dpr: () => number;
  steps: () => number;
  ready: () => Promise<void>; dispose: () => void;
}

export function mountBlock<O>(el: HTMLElement, env: Env, o: O,
  build: Builder<O>, name: string): Block {
  const choice = chooseForm(env);
  const st = { form: choice.form, reason: choice.reason, frames: 0,
    gone: false, visible: false, dpr: 0, steps: 0 };
  const q = qualityFor(st.form, env);
  const meter = new FrameMeter(q.budgetMs);
  el.dataset.block = name;
  el.dataset.form = st.form;
  let cleanup: Array<() => void> = [];
  const fallBack = (why: string) => {
    cleanup.forEach((f) => f());
    cleanup = [];
    el.querySelector("canvas[data-block]")?.remove();
    st.form = "static";
    st.reason = why;
    el.dataset.form = "static";
    el.dataset.why = why;
    // the page hides its poster while this is set
    delete el.dataset.ready;
  };
  const ready = st.form === "static" ? Promise.resolve() :
    boot(el, env, o, build, st, q, meter, () => fallBack("slow")).then(
      (c) => { if (st.gone) c(); else cleanup.push(c); },
      (e: Error) => fallBack(`failed: ${e.message}`));
  return {
    form: () => st.form, reason: () => st.reason, frames: () => st.frames,
    frameMs: () => meter.average(), budgetMs: () => q.budgetMs,
    dpr: () => st.dpr, steps: () => st.steps, ready: () => ready,
    dispose: () => { st.gone = true; cleanup.forEach((f) => f());
      cleanup = []; },
  };
}

interface St { form: Form; reason: string; frames: number; gone: boolean;
  visible: boolean; dpr: number; steps: number }

async function boot<O>(el: HTMLElement, env: Env, o: O, build: Builder<O>,
  st: St, q: Quality, meter: FrameMeter,
  slow: () => void): Promise<() => void> {
  const { threeOf } = await import("../three-kit");
  const THREE = threeOf<typeof T>();
  const canvas = el.ownerDocument.createElement("canvas");
  canvas.dataset.block = "canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%";
  el.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true,
    antialias: st.form === "full", powerPreference: "low-power" });
  st.dpr = q.dpr;
  renderer.setPixelRatio(q.dpr);
  const size = () => ({ w: canvas.clientWidth || 1,
    h: canvas.clientHeight || 1 });
  const ctx: Ctx = { THREE, renderer, canvas, el, env, form: st.form,
    quality: q, rtl: isRtl(el), size };
  let built: Built;
  try { built = await build(ctx, o); } catch (e) {
    renderer.dispose();
    canvas.remove();
    throw e;
  }
  return run(ctx, built, st, meter, slow, renderer);
}

function run(ctx: Ctx, b: Built, st: St, meter: FrameMeter,
  slow: () => void, renderer: T.WebGLRenderer): () => void {
  const fit = () => {
    const { w, h } = ctx.size();
    renderer.setSize(w, h, false);
    b.resize?.(w, h);
    if (st.form === "still") b.draw({ t: 0, dt: 0 });
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(ctx.canvas);
  let raf = 0, last = 0;
  const tick = (now: number) => {
    const t0 = performance.now();
    b.draw({ t: now / 1000, dt: Math.min(0.1, (now - last) / 1000) });
    meter.record(performance.now() - t0);
    last = now;
    st.frames++;
    const step = nextStep(st.dpr, meter.over());
    if (step) {
      st.steps++;
      meter.reset();
      if (step === "static") return slow();
      st.dpr = step.dpr;
      renderer.setPixelRatio(st.dpr);
      fit();
    }
    raf = nextFrame(tick);
  };
  const stop = () => { stopFrame(raf); raf = 0; };
  const go = () => { if (!raf && st.form !== "still") {
    last = performance.now(); raf = nextFrame(tick); } };
  const io = new IntersectionObserver((es) => {
    st.visible = es.some((e) => e.isIntersecting);
    if (st.visible) go(); else stop();
  });
  io.observe(ctx.el);
  const doc = ctx.el.ownerDocument;
  const vis = () => (doc.hidden ? stop() : st.visible && go());
  doc.addEventListener("visibilitychange", vis);
  const lost = (e: Event) => { e.preventDefault(); stop();
    ctx.el.dataset.form = "static"; st.form = "static";
    delete ctx.el.dataset.ready; };
  ctx.canvas.addEventListener("webglcontextlost", lost);
  ctx.el.dataset.ready = "true";
  return () => {
    stop(); io.disconnect(); ro.disconnect();
    doc.removeEventListener("visibilitychange", vis);
    ctx.canvas.removeEventListener("webglcontextlost", lost);
    b.dispose();
    renderer.dispose();
    renderer.forceContextLoss?.();
    ctx.canvas.remove();
  };
}

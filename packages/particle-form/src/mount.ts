// Put a formed shape on a canvas. The pointer scatters it and it flows
// home. Reduced motion draws the formed shape once and nothing moves.
// The loop sleeps when the shape is at rest or scrolled out of view.
import {
  nextFrame, stopFrame, share, onStep,
} from "../../../tools/lib/governor.mjs";
import { drawForm } from "./draw";
import type { FormShape } from "./form";
import { createSim, type SimOptions } from "./sim";
import type { Pt } from "./types";

export interface MountOptions extends Pick<SimOptions, "radius" | "push"
  | "spring" | "damping" | "seed"> {
  colour?: string;                 // default #ffffff
  size?: number;                   // dot radius in px; default 1.5
  dprCap?: number;                 // pixel ratio ceiling; default 2
  start?: "scattered" | "formed";  // default scattered: it assembles
  reducedMotion?: boolean;         // default: the visitor's setting
  label?: string;                  // what a screen reader is told
}

export interface FormHandle {
  stats(): { displacement: number; still: boolean; running: boolean };
  pointer(p: Pt | null): void;     // in shape px; null lets go
  dispose(): void;
}

const reducedNow = () => typeof matchMedia === "function"
  && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function mountParticleForm(canvas: HTMLCanvasElement,
  shape: FormShape, o: MountOptions = {}): FormHandle {
  const ctx = canvas.getContext("2d");
  const full = () => Math.min(globalThis.devicePixelRatio || 1,
    o.dprCap ?? 2);
  const size = (share_: number) => {
    canvas.width = Math.round(shape.width * full() * share_);
    canvas.height = Math.round(shape.height * full() * share_);
  };
  size(share());
  const dpr = full() * share();
  canvas.style.width = `${shape.width}px`;
  canvas.style.height = `${shape.height}px`;
  canvas.style.touchAction = "pan-y";
  if (o.label) { canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", o.label); }
  let still = o.reducedMotion ?? reducedNow();
  const sim = createSim(shape.home, { ...o, width: shape.width,
    height: shape.height, start: still ? "formed" : o.start ?? "scattered" });
  const style = { colour: o.colour ?? "#ffffff", size: o.size ?? 1.5, dpr,
    width: shape.width, height: shape.height };
  let ptr: Pt | null = null, raf = 0, last = 0, visible = true, dead = false;
  const draw = () => { if (ctx) drawForm(ctx, sim, style); };
  // a step down draws fewer pixels
  const unstep = onStep((s) => { size(s); style.dpr = full() * s; draw(); });

  const frame = (t: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    sim.step(dt, ptr);
    draw();
    if (ptr || !sim.settled()) wake(); else last = 0;
  };
  function wake() {
    if (!raf && !still && visible && !dead) raf = nextFrame(frame);
  }
  const local = (e: PointerEvent): Pt => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * shape.width) / (r.width || 1),
      y: ((e.clientY - r.top) * shape.height) / (r.height || 1) };
  };
  const move = (e: PointerEvent) => { if (!still) { ptr = local(e); wake(); } };
  const leave = () => { ptr = null; wake(); };
  const toStill = () => { still = true; ptr = null; sim.snap(); draw(); };
  const mq = typeof matchMedia === "function" && o.reducedMotion === undefined
    ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const onMq = () => { if (mq!.matches) toStill(); };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  for (const k of ["pointerleave", "pointercancel", "pointerup"]) {
    canvas.addEventListener(k, leave);
  }
  mq?.addEventListener("change", onMq);
  const io = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((es) => {
      visible = es[es.length - 1]!.isIntersecting;
      if (visible) wake();
    }) : null;
  io?.observe(canvas);
  draw();
  wake();

  return {
    stats: () => ({ displacement: sim.displacement(), still,
      running: raf !== 0 }),
    pointer: (p) => { if (!still) { ptr = p; wake(); } },
    dispose: () => {
      dead = true; unstep(); stopFrame(raf); raf = 0;
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      for (const k of ["pointerleave", "pointercancel", "pointerup"]) {
        canvas.removeEventListener(k, leave);
      }
      mq?.removeEventListener("change", onMq);
      io?.disconnect();
    },
  };
}

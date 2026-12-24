// Drives one started runner: sizes the canvas, follows the pointer,
// pauses when off screen or hidden, and steps the particle count
// down if frames run long. It owns no GPU code.
import {
  nextFrame, stopFrame,
} from "../../../../tools/lib/governor.mjs";
import { isRtl, pixelRatioCap, type Env } from "../capabilities";
import type { Frame, LogEntry, Runner } from "./types";

export interface Drive {
  stop(): void;
  pause(on: boolean): void;
  frames(): number;
  active(): number;
}

const SLOW_MS = 24, WINDOW = 20;

export function drive(el: HTMLElement, canvas: HTMLCanvasElement,
  runner: Runner, env: Env, count: number,
  log: (step: string, detail: string) => void): Drive {
  const st = { frames: 0, active: count, t: 0, lastDrawn: 0, on: false,
    px: 0, py: 0, visible: true, paused: false, raf: 0, gone: false,
    dts: [] as number[] };
  const floor = Math.max(1024, Math.floor(count / 4));
  const size = () => {
    const r = el.getBoundingClientRect(), dpr = pixelRatioCap(env);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    runner.resize(canvas.width, canvas.height);
  };
  const aspect = () => canvas.width / Math.max(canvas.height, 1);
  const point = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    st.px = ((e.clientX - r.left) / r.width * 2 - 1) * aspect();
    st.py = 1 - (e.clientY - r.top) / r.height * 2;
    st.on = true;
  };
  const tick = (now: number) => {
    st.raf = 0;
    if (st.gone) return;
    const gap = st.lastDrawn ? now - st.lastDrawn : 16;
    const dt = Math.min(gap / 1000, 0.05);
    const f: Frame = { dt, t: st.t + dt, aspect: aspect(),
      dir: isRtl(el) ? -1 : 1, px: st.px, py: st.py, on: st.on,
      sizePx: 3.2 * pixelRatioCap(env) };
    let drawn = false;
    try { drawn = runner.frame(f, st.active); } catch (e) {
      log("error", String(e)); }
    if (drawn) {
      st.t += dt;
      st.frames++;
      if (st.lastDrawn) slow(st, gap, floor, log);
      st.lastDrawn = now;
    }
    schedule();
  };
  const schedule = () => {
    const run = !st.gone && !st.paused && st.visible && !document.hidden;
    if (!st.raf && run)
      st.raf = nextFrame(tick);
  };
  const ro = new ResizeObserver(size);
  const io = new IntersectionObserver((es) => {
    st.visible = es.some((e) => e.isIntersecting);
    st.lastDrawn = 0;
    schedule();
  });
  const onVis = () => { st.lastDrawn = 0; schedule(); };
  const off = () => { st.on = false; };
  size();
  ro.observe(el); io.observe(el);
  el.addEventListener("pointermove", point, { passive: true });
  el.addEventListener("pointerleave", off);
  document.addEventListener("visibilitychange", onVis);
  schedule();
  return {
    frames: () => st.frames, active: () => st.active,
    pause: (on) => {
      st.paused = on;
      st.lastDrawn = 0;
      if (on) { stopFrame(st.raf); st.raf = 0; } else schedule();
    },
    stop: () => {
      st.gone = true;
      stopFrame(st.raf);
      ro.disconnect(); io.disconnect();
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerleave", off);
      document.removeEventListener("visibilitychange", onVis);
    },
  };
}

// A window of long frames (20 frames, or 0.6 s, whichever is first)
// means fewer particles, never a stall. Very slow frames halve it.
function slow(st: { dts: number[]; active: number }, ms: number,
  floor: number, log: (s: string, d: string) => void): void {
  st.dts.push(ms);
  const sum = st.dts.reduce((a, b) => a + b, 0);
  if (st.dts.length < WINDOW && sum < 600) return;
  const mean = sum / st.dts.length;
  st.dts = [];
  if (mean > SLOW_MS && st.active > floor) {
    const keep = mean > 100 ? 0.5 : 0.7;
    st.active = Math.max(floor, Math.floor(st.active * keep));
    log("quality", `frames ${mean.toFixed(1)} ms, particles ${st.active}`);
  }
}

export type { LogEntry };

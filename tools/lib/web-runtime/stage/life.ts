// How a stage adapter's loop lives: frames only while the mount is on
// screen and the tab is visible, and a way out when the GPU takes the
// WebGL context away. Nothing here draws.

import {
  nextFrame, stopFrame, ratio,
} from "../../governor.mjs";
/** Call `frame` every animation frame while `host` is on screen and
 * the tab is shown. Returns the function that ends it for good. */
export function visibleFrames(host: HTMLElement,
  frame: (now: number) => void): () => void {
  let raf = 0, on = true, seen = true;
  const run = (now: number) => {
    raf = 0;
    if (!on || !seen || document.hidden) return;
    frame(now);
    if (on) raf = nextFrame(run);
  };
  const kick = () => {
    if (on && !raf && seen && !document.hidden) {
      raf = nextFrame(run);
    }
  };
  const io = typeof IntersectionObserver === "undefined" ? null :
    new IntersectionObserver((es) => {
      seen = es.some((e) => e.isIntersecting); kick();
    });
  io?.observe(host);
  document.addEventListener("visibilitychange", kick);
  kick();
  return () => {
    on = false; stopFrame(raf); raf = 0; io?.disconnect();
    document.removeEventListener("visibilitychange", kick);
  };
}

/** When the context is lost (GPU reset, tab discarded) run `lost` once.
 * The event is cancelled so the browser may restore it; the page does
 * not rely on that. Returns the function that stops listening. */
export function onContextLost(cv: HTMLCanvasElement,
  lost: () => void): () => void {
  let done = false;
  const f = (e: Event) => {
    e.preventDefault();
    if (!done) { done = true; lost(); }
  };
  cv.addEventListener("webglcontextlost", f);
  return () => cv.removeEventListener("webglcontextlost", f);
}

/** Give a canvas's WebGL context back to the browser (about sixteen
 * may live at once). Safe on a canvas with no WebGL context. */
export function releaseGl(cv: HTMLCanvasElement): void {
  for (const k of ["webgl2", "webgl"] as const) {
    const gl = cv.getContext(k) as WebGLRenderingContext | null;
    if (gl) { gl.getExtension("WEBGL_lose_context")?.loseContext(); return; }
  }
}

/** Pixels to draw at: the host's box times the screen's ratio, the
 * long side at most `max`. */
export function boxSize(host: HTMLElement, max: number, dprMax = 2) {
  const b = host.getBoundingClientRect();
  // Never above 2, whatever the caller asks for (webgl-budget).
  const k = Math.min(dprMax, ratio(2));
  const w = Math.max(1, b.width * k), h = Math.max(1, b.height * k);
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * s)),
    height: Math.max(1, Math.round(h * s)) };
}

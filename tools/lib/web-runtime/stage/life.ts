// How a stage adapter's loop lives: frames only while the mount is on
// screen and the tab is visible, and a way out when the GPU takes the
// WebGL context away. Nothing here draws.

/** Call `frame` every animation frame while `host` is on screen and
 * the tab is shown. Returns the function that ends it for good. */
export function visibleFrames(host: HTMLElement,
  frame: (now: number) => void): () => void {
  let raf = 0, on = true, seen = true;
  const run = (now: number) => {
    raf = 0;
    if (!on || !seen || document.hidden) return;
    frame(now);
    if (on) raf = requestAnimationFrame(run);
  };
  const kick = () => {
    if (on && !raf && seen && !document.hidden) {
      raf = requestAnimationFrame(run);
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
    on = false; cancelAnimationFrame(raf); raf = 0; io?.disconnect();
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

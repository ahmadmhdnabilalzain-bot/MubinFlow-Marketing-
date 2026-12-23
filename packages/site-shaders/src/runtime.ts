// Page runtime: mounts a preset into an element, or the static
// fallback, and pauses on hidden tabs or an over-budget frame loop.
import { choose, cssGradient, readHints, type Choice, type Hints }
  from "./fallback";
import { FrameBudget, type BudgetOptions } from "./budget";
import { makeDrawer, type Drawer } from "./gl";
import { pauseButton } from "./pause-button";
import { buildPreset, type PresetName } from "./presets";

export type MountOptions = {
  preset: PresetName;
  colours: readonly string[];
  budget?: BudgetOptions;
  fallbackImage?: string; // url used instead of the CSS gradient
  atlas?: string; // url of the card pictures (same origin)
};
export type Mounted = { choice: Choice; stop: () => void };

function still(el: HTMLElement, o: MountOptions): void {
  el.style.background = o.fallbackImage
    ? `center / cover url(${JSON.stringify(o.fallbackImage)})`
    : cssGradient(o.colours);
}

function glOf(c: HTMLCanvasElement): WebGLRenderingContext | null {
  return c.getContext("webgl") as WebGLRenderingContext | null;
}

export function mount(el: HTMLElement, o: MountOptions,
  hints?: Hints): Mounted {
  const canvas = document.createElement("canvas");
  const gl = glOf(canvas);
  const h = hints ?? readHints(window as never, gl !== null);
  const choice = choose(h);
  if (choice.mode === "static" || !gl) {
    still(el, o);
    return { choice, stop: () => undefined };
  }
  canvas.style.cssText = "width:100%;height:100%;display:block";
  el.appendChild(canvas);
  return { choice, stop: loop(el, canvas, gl, o) };
}

function loop(el: HTMLElement, canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext, o: MountOptions): () => void {
  const lose = (): void =>
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  let drawer: Drawer;
  try {
    drawer = makeDrawer(gl, buildPreset(o.preset, o.colours));
  } catch {
    canvas.remove(); lose(); still(el, o);
    return () => undefined;
  }
  if (o.atlas) {
    const img = new Image();
    img.onload = (): void => drawer.setAtlas(img);
    img.src = o.atlas;
  }
  const budget = new FrameBudget(o.budget);
  let raf = 0, dead = false, seen = true, paused = false;
  const tick = (ms: number): void => {
    size(el, canvas);
    drawer.draw(ms / 1000);
    if (budget.frame(ms) === "tripped") { give(); return; }
    if (budget.state === "running") raf = requestAnimationFrame(tick);
  };
  const vis = (): void => {
    const hidden = document.hidden || !seen || paused;
    budget.setHidden(hidden);
    cancelAnimationFrame(raf);
    if (!hidden && !dead) raf = requestAnimationFrame(tick);
  };
  const unwatch = watch(el, canvas, {
    seen: (on) => { seen = on; vis(); }, give: () => give() });
  if (typeof getComputedStyle === "function"
    && getComputedStyle(el).position === "static")
    el.style.position = "relative";
  const unpress = pauseButton(el, (on) => { paused = on; vis(); });
  const end = (): void => {
    dead = true; cancelAnimationFrame(raf); unwatch(); canvas.remove();
    unpress();
    lose(); document.removeEventListener("visibilitychange", vis);
  };
  const give = (): void => { end(); still(el, o); };
  document.addEventListener("visibilitychange", vis);
  vis();
  return end;
}

/** A new width or height drops the drawing buffer, so set it only when
 * the box has changed. */
function size(el: HTMLElement, c: HTMLCanvasElement): void {
  if (c.width !== el.clientWidth) c.width = el.clientWidth;
  if (c.height !== el.clientHeight) c.height = el.clientHeight;
}

/** Off screen, a lost context and a new reduced-motion request. */
function watch(el: HTMLElement, canvas: HTMLCanvasElement,
  on: { seen: (inView: boolean) => void; give: () => void }): () => void {
  const lost = (e: Event): void => { e.preventDefault(); on.give(); };
  canvas.addEventListener("webglcontextlost", lost);
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const turned = (): void => { if (calm?.matches) on.give(); };
  calm?.addEventListener?.("change", turned);
  const io = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((es) => {
      on.seen(es[es.length - 1]?.isIntersecting ?? true);
    }) : null;
  io?.observe(el);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    calm?.removeEventListener?.("change", turned);
    io?.disconnect();
  };
}

// Text through a shader: warp under the pointer, ASCII, or particles
// that assemble into the letters. The element keeps its words in the
// DOM (selectable, searchable, read aloud); they are made clear and an
// aria-hidden canvas draws over them. With reduced motion, no WebGL,
// a failed build, or a slow frame budget, the plain text shows.
import type { Env } from "../../capabilities";
import { watchMotion } from "../../interact/motion";
import { frameLoop, makeBudget } from "../../interact/budget";
import { damp } from "../../interact/math";
import { drawAscii, asciiRows, density, RAMP } from "./ascii";
import { drawSwarm, makeSwarm, samplePoints, spread, stepSwarm, type Swarm }
  from "./assemble";
import { rasterise, type Raster } from "./rasterise";
import { createWarp } from "./warp";

export type Mode = "warp" | "ascii" | "assemble";
export interface TextGlOptions {
  mode: Mode; ramp?: string; cell?: number; maxPoints?: number; seed?: number;
}
export interface TextGl {
  readonly mode: Mode;
  readonly canvas: HTMLCanvasElement;
  slow: () => boolean;
  dispose: () => void;
}
interface Pt { x: number; y: number }
interface Painter {
  frame: (now: number, dt: number, m: Pt | null, k: number) => boolean;
  dispose: () => void;
}

// Lines that already carry a picture: a second one would capture the
// first one's clear colour as the line's own.
const MOUNTED = new WeakSet<HTMLElement>();

export const textGlWanted = (env: Env): boolean =>
  !env.reducedMotion && env.webgl;

function asciiPainter(r: Raster, canvas: HTMLCanvasElement,
  o: TextGlOptions, colour: string): Painter {
  const ctx = canvas.getContext("2d")!;
  const cellW = (o.cell ?? 8) * r.scale, cellH = cellW * 1.9;
  const cols = Math.max(1, Math.round(canvas.width / cellW));
  const rows = Math.max(1, Math.round(canvas.height / cellH));
  const src = r.canvas.getContext("2d")!
    .getImageData(0, 0, canvas.width, canvas.height);
  const dens = density(src.data, canvas.width, canvas.height, cols, rows);
  const font = `${cellH * 0.9}px ui-monospace,Menlo,Consolas,monospace`;
  const w = canvas.width / cols, h = canvas.height / rows;
  return {
    frame(now, _dt, m, k) {
      drawAscii(ctx, asciiRows(dens, cols, rows, o.ramp ?? RAMP, m, k,
        now / 1000), w, h, colour, font);
      return k > 0.01;
    },
    dispose() { /* nothing held */ },
  };
}

function assemblePainter(r: Raster, canvas: HTMLCanvasElement,
  o: TextGlOptions, colour: string): Painter {
  const ctx = canvas.getContext("2d")!;
  const px = r.canvas.getContext("2d")!
    .getImageData(0, 0, canvas.width, canvas.height).data;
  const pts = samplePoints(px, canvas.width, canvas.height,
    o.maxPoints ?? 5000, o.seed ?? 7);
  const s: Swarm = makeSwarm(pts, canvas.width, canvas.height, o.seed ?? 11);
  const size = Math.max(1.5, 1.4 * r.scale);
  return {
    frame(_now, dt, m, k) {
      const push = m && k > 0.01 ? { x: m.x * canvas.width,
        y: m.y * canvas.height, radius: 70 * r.scale, force: 5200 * r.scale }
        : null;
      stepSwarm(s, dt / 1000, push);
      drawSwarm(ctx, s, colour, size);
      return spread(s) > 0.4 * r.scale || push !== null;
    },
    dispose() { /* nothing held */ },
  };
}

function warpPainter(r: Raster, canvas: HTMLCanvasElement): Painter | null {
  const w = createWarp(canvas, r.canvas);
  if (!w) return null;
  return {
    frame(now, _dt, m, k) {
      w.draw(m ?? { x: 0.5, y: 0.5 }, k, now / 1000);
      return k > 0.01;
    },
    dispose: w.dispose,
  };
}

function build(r: Raster, canvas: HTMLCanvasElement, o: TextGlOptions,
  colour: string): Painter | null {
  canvas.width = r.canvas.width; canvas.height = r.canvas.height;
  if (o.mode === "warp") return warpPainter(r, canvas);
  try {
    return o.mode === "ascii" ? asciiPainter(r, canvas, o, colour) :
      assemblePainter(r, canvas, o, colour);
  } catch { return null; }
}

export function mountTextGl(el: HTMLElement, env: Env,
  o: TextGlOptions): TextGl | null {
  const first = mountCore(el, env, o);
  return first ? again(el, env, o, first) : null;
}

function mountCore(el: HTMLElement, env: Env,
  o: TextGlOptions): TextGl | null {
  if (!textGlWanted(env) || !el.textContent?.trim()) return null;
  if (MOUNTED.has(el)) return null;
  const colour = getComputedStyle(el).color;
  const r = rasterise(el, env);
  const canvas = el.ownerDocument.createElement("canvas");
  const painter = build(r, canvas, o, colour);
  if (!painter) return null;
  const restore = hideText(el, canvas);
  MOUNTED.add(el);
  return run(el, canvas, painter, o.mode, restore);
}

// A webfont that loads later moves the letters: the raster is taken
// again (the plain words return for an instant, then the picture).
function again(el: HTMLElement, env: Env, o: TextGlOptions,
  first: TextGl): TextGl {
  const fonts = el.ownerDocument.fonts;
  if (!fonts) return first;
  let cur = first, off = false;
  const redo = (): void => {
    if (off || cur.slow()) return;
    cur.dispose();
    const n = mountCore(el, env, o);
    if (n) cur = n; else off = true;
  };
  fonts.addEventListener("loadingdone", redo);
  if (fonts.status === "loading") void fonts.ready.then(redo);
  return { get mode() { return cur.mode; }, get canvas() { return cur.canvas; },
    slow: () => cur.slow(),
    dispose() {
      off = true; fonts.removeEventListener("loadingdone", redo);
      cur.dispose();
    } };
}

// The words go clear, not away: they stay in the DOM and the tree.
function hideText(el: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const saved = { color: el.style.color, shadow: el.style.textShadow,
    position: el.style.position };
  if (getComputedStyle(el).position === "static") {
    el.style.position = "relative";
  }
  el.style.color = "transparent"; el.style.textShadow = "none";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%;pointer-events:none";
  el.append(canvas);
  return () => {
    canvas.remove();
    el.style.color = saved.color; el.style.textShadow = saved.shadow;
    el.style.position = saved.position;
  };
}

function run(el: HTMLElement, canvas: HTMLCanvasElement, painter: Painter,
  mode: Mode, restore: () => void): TextGl {
  let m: Pt | null = null, goal = 0, k = 0, slow = false, dead = false;
  const loop = frameLoop((now, dt) => {
    k = damp(k, goal, dt, 140);
    const again = painter.frame(now, dt, m, k);
    return again || goal > 0 || k > 0.01;
  }, makeBudget(6), () => { slow = true; stop(); });
  const move = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    m = { x: (e.clientX - b.left) / b.width,
      y: (e.clientY - b.top) / b.height };
    goal = 1; loop.wake();
  };
  const leave = () => { goal = 0; loop.wake(); };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  // The picture is a fixed size and holds the only visible words: if
  // the GPU drops it or the box changes size, the plain text returns.
  canvas.addEventListener("webglcontextlost", stop);
  const size = `${el.offsetWidth}x${el.offsetHeight}`;
  const ro = typeof ResizeObserver === "function" ?
    new ResizeObserver(() => {
      if (`${el.offsetWidth}x${el.offsetHeight}` !== size) stop();
    }) : null;
  ro?.observe(el);
  // less motion asked for later: the plain words again
  let unwatch = () => {};
  function stop(): void {
    if (dead) return;
    dead = true; loop(); ro?.disconnect(); unwatch();
    canvas.removeEventListener("webglcontextlost", stop);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    MOUNTED.delete(el);
    painter.dispose(); restore();
  }
  unwatch = watchMotion(el.ownerDocument?.defaultView, (on) => {
    if (on) stop();
  });
  if (dead) unwatch();
  return { mode, canvas, slow: () => slow, dispose: stop };
}

export { RAMP, asciiRows, density } from "./ascii";
export { samplePoints, makeSwarm, stepSwarm, spread } from "./assemble";
export { rasterise, wrapLines, lineHeightPx, baselineY } from "./rasterise";
export { WARP_FRAG, WARP_VERT } from "./warp";

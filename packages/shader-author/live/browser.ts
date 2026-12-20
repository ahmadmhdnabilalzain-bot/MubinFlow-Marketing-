// What runs inside the page: compile the passes, draw them, and read
// the frames back as the numbers the judge reads (and as pictures).
import { authoredRenderer, type Drawer } from "../src/render";
import type { AssembledPass, Inspect, ShaderControl } from "../src/types";

type Spec = { passes: AssembledPass[]; controls: ShaderControl[];
  w: number; h: number; colours?: string[]; values?: Record<string, number> };
type Built = { gl: WebGL2RenderingContext; canvas: HTMLCanvasElement;
  d: Drawer };

const FRAMES = 24;
const TAU = Math.PI * 2;

// One shared context: browsers cap how many a page may hold.
const canvas = document.createElement("canvas");
const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true })!;

function open(s: Spec): Built {
  canvas.width = s.w; canvas.height = s.h;
  return { gl, canvas, d: authoredRenderer(gl, s.passes, s.controls) };
}

function read(b: Built, s: Spec, a: number): Uint8Array {
  if (b.d.ok) b.d.draw(a, s.values ?? {}, s.colours);
  const px = new Uint8Array(s.w * s.h * 4);
  b.gl.readPixels(0, 0, s.w, s.h, b.gl.RGBA, b.gl.UNSIGNED_BYTE, px);
  return px;
}

function spreadOf(px: Uint8Array): number {
  const n = px.length / 4;
  let sum = 0, sq = 0;
  for (let i = 0; i < px.length; i += 4) {
    const y = (px[i]! * .2126 + px[i + 1]! * .7152 + px[i + 2]! * .0722)
      / 255;
    sum += y; sq += y * y;
  }
  return Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2));
}

function diff(a: Uint8Array, b: Uint8Array): number {
  let s = 0, n = 0;
  for (let i = 0; i < a.length; i += 4)
    for (let k = 0; k < 3; k++) { s += Math.abs(a[i + k]! - b[i + k]!); n++; }
  return s / n / 255;
}

const median = (v: number[]) => [...v].sort((x, y) => x - y)[
  Math.floor(v.length / 2)]!;

/** Compile, or the log; then 24 frames round the loop, measured. */
function inspect(s: Spec) {
  const b = open(s);
  if (!b.d.ok) return { compiled: false as const, pass: b.d.pass,
    log: b.d.log };
  const frames = Array.from({ length: FRAMES }, (_, k) =>
    read(b, s, k / FRAMES * TAU));
  const steps = frames.map((f, k) => diff(f, frames[(k + 1) % FRAMES]!));
  const spreads = frames.map(spreadOf);
  const ms: number[] = [];
  for (let k = 0; k < 5; k++) { const t = performance.now();
    read(b, s, k); ms.push(performance.now() - t); }
  const out: Inspect = { spread: median(spreads),
    motion: Math.max(...frames.map((f) => diff(frames[0]!, f))),
    seam: steps[FRAMES - 1]!, step: median(steps.slice(0, FRAMES - 1)),
    ms: median(ms) };
  b.d.dispose();
  return { compiled: true as const, inspect: out };
}

/** One frame as a data URL at loop angle a (0..2 pi). */
function frame(s: Spec, a: number, type: string): string {
  const b = open(s);
  if (!b.d.ok) return "";
  read(b, s, a);
  const url = b.canvas.toDataURL(type, 0.92);
  if (b.d.ok) b.d.dispose();
  return url;
}

/** Frames at given loop fractions, as data URLs, one context. */
function strip(s: Spec, fracs: number[], type: string): string[] {
  const b = open(s);
  if (!b.d.ok) return [];
  const urls = fracs.map((f) => { read(b, s, f * TAU);
    return b.canvas.toDataURL(type, 0.92); });
  if (b.d.ok) b.d.dispose();
  return urls;
}

(globalThis as unknown as { LIVE: object }).LIVE = { inspect, frame, strip };

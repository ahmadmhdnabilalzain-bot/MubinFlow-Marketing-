// The browser side of the tests and the live run: the real solid
// renderer on one shared canvas, the page pictures, and readbacks.
import { backdrop, type BackdropKind } from "./page";
import { solidRenderer, type SolidRenderer } from "../src/render";

type Spec = { w: number; h: number; t?: number; bg?: BackdropKind;
  matcap?: BackdropKind; settings?: Record<string, unknown> };

let gl: WebGL2RenderingContext | null = null;
let canvas: HTMLCanvasElement;
let rend: SolidRenderer;

function context(w: number, h: number): WebGL2RenderingContext {
  if (!gl) {
    canvas = document.createElement("canvas");
    gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true,
      premultipliedAlpha: true })!;
    rend = solidRenderer(gl);
  }
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  return gl;
}

function prepare(s: Spec, debug = false): WebGL2RenderingContext {
  const g = context(s.w, s.h);
  rend.setBackdrop(s.bg ? backdrop(s.bg, s.w, s.h) : null);
  rend.setMatcap(s.matcap ? backdrop(s.matcap, 64, 64) : null);
  rend.draw(s.t ?? 0, s.settings ?? {}, debug);
  return g;
}

/** RGBA, top row first. */
function read(g: WebGL2RenderingContext, w: number, h: number): number[] {
  const px = new Uint8Array(w * h * 4);
  g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
  const out = new Array<number>(px.length);
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w * 4; i++)
      out[y * w * 4 + i] = px[(h - 1 - y) * w * 4 + i]!;
  return out;
}

const pixels = (s: Spec): number[] => read(prepare(s), s.w, s.h);

/** The backdrop alone, as the renderer would sample it. */
const page = (s: Spec): number[] => {
  const c = backdrop(s.bg ?? "plain", s.w, s.h);
  return Array.from(c.getContext("2d")!.getImageData(0, 0, s.w, s.h)
    .data);
};

/** March steps a pixel, 0..1 of the cap, from the debug view. */
const steps = (s: Spec): number[] => read(prepare(s, true), s.w, s.h);

/** Milliseconds a frame takes (drawn, then forced to finish). */
function timing(s: Spec, frames: number): number[] {
  const g = prepare(s);
  const one = new Uint8Array(4);
  const out: number[] = [];
  for (let i = 0; i < frames; i++) {
    const a = performance.now();
    rend.draw(i * 0.1, s.settings ?? {});
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, one);
    out.push(performance.now() - a);
  }
  return out;
}

/** The frame as a JPEG or PNG data URL. */
function frame(s: Spec, type: string): string {
  prepare(s);
  const copy = document.createElement("canvas");
  copy.width = s.w; copy.height = s.h;
  const x = copy.getContext("2d")!;
  x.drawImage(canvas, 0, 0);
  return copy.toDataURL(type, 0.92);
}

const programs = (): number => rend.programs();

Object.assign(globalThis, { LIVE: { pixels, page, steps, timing, frame,
  programs } });

// Puts a stack on a canvas: WebGL2 when there is one, a drawn still
// when there is not, and a refusal (with the reason) when the stack
// breaks a limit. Never throws for a missing GPU.
import { createRenderer, type Renderer } from "./renderer";
import { checkStack } from "./plan";
import { paintStill } from "./still";
import type { StackSpec } from "./types";

export type Mounted = {
  mode: "webgl" | "still" | "refused";
  /** Why it is a still or refused; null when WebGL runs. */
  reason: string | null;
  /** The canvas that shows the result: the one given, or its
   * replacement when the given one had already gone to WebGL. */
  canvas: HTMLCanvasElement;
  draw: (timeS: number) => void;
  /** Passes the last draw ran (0 for a still). */
  passes: () => number;
  /** Runs `draw` every frame until `stop`. */
  play: () => void;
  stop: () => void;
};

export type MountOptions = {
  /** Skip WebGL (a test, or a visitor who asked for less). */
  forceStill?: boolean;
};

const STILL_NOTE = "; effects are not drawn in a still";
const NO_GL = "WebGL2 is not available";

function tryGl(canvas: HTMLCanvasElement, spec: StackSpec):
{ r: Renderer } | { why: string } {
  try {
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: false,
      preserveDrawingBuffer: true, antialias: false });
    return gl ? { r: createRenderer(gl, spec) } : { why: NO_GL };
  } catch (e) { return { why: `WebGL2 failed: ${(e as Error).message}` }; }
}

/** A canvas that already went to WebGL cannot take a 2D context. */
function canvas2d(canvas: HTMLCanvasElement): HTMLCanvasElement {
  if (canvas.getContext("2d") !== null) return canvas;
  const next = document.createElement("canvas");
  canvas.replaceWith(next);
  return next;
}

function toStill(m: Mounted, spec: StackSpec, why: string): Mounted {
  const target = canvas2d(m.canvas);
  const fx = spec.layers.some((l) => l.effects?.length);
  m.mode = "still"; m.canvas = target;
  m.reason = why + (fx ? STILL_NOTE : "");
  m.draw = () => paintStill(target, spec);
  m.draw(0);
  return m;
}

export function mountStack(canvas: HTMLCanvasElement, spec: StackSpec,
  o: MountOptions = {}): Mounted {
  const verdict = checkStack(spec);
  let last = 0, raf = 0;
  const m: Mounted = { mode: "refused", reason: null, canvas,
    draw: () => {}, passes: () => last,
    play() {
      const tick = (t: number) => { m.draw(t / 1000);
        raf = requestAnimationFrame(tick); };
      m.stop(); raf = requestAnimationFrame(tick);
    },
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; } };
  if (!verdict.ok) return { ...m, reason: verdict.reason };
  canvas.width = spec.width; canvas.height = spec.height;
  const got = o.forceStill ? { why: "WebGL2 was switched off" }
    : tryGl(canvas, spec);
  if ("why" in got) return toStill(m, spec, got.why);
  m.mode = "webgl";
  m.draw = (t) => { last = got.r.draw(t); };
  return m;
}

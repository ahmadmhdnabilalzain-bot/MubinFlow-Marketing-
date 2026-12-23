// Puts a stack on a canvas: WebGL2 when there is one, a drawn still
// when there is not, and a refusal (with the reason) when the stack
// breaks a limit. Never throws for a missing GPU.
import {
  nextFrame, stopFrame, onStep, share,
} from "../../../tools/lib/governor.mjs";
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
  /** Stops, gives back the GPU buffers, programs and textures and
   * lets go of the WebGL context; draws nothing after. The canvas
   * cannot take another WebGL stack: mount on a new one. Safe to
   * repeat. */
  dispose: () => void;
};

export type MountOptions = {
  /** Skip WebGL (a test, or a visitor who asked for less). */
  forceStill?: boolean;
};

const STILL_NOTE = "; effects are not drawn in a still";
const NO_GL = "WebGL2 is not available";

const release = (gl: WebGL2RenderingContext | WebGLRenderingContext |
  null): void => { gl?.getExtension("WEBGL_lose_context")?.loseContext(); };

function tryGl(canvas: HTMLCanvasElement, spec: StackSpec):
{ r: Renderer; gl: WebGL2RenderingContext } | { why: string } {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2", { premultipliedAlpha: false,
      preserveDrawingBuffer: true, antialias: false });
    return gl ? { r: createRenderer(gl, spec), gl } : { why: NO_GL };
  } catch (e) {
    release(gl);
    return { why: `WebGL2 failed: ${(e as Error).message}` };
  }
}

/** A renderer at the share of each side the governor allows now. */
function shared(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement,
  spec: StackSpec): Renderer {
  const width = Math.max(1, Math.round(spec.width * share()));
  const height = Math.max(1, Math.round(spec.height * share()));
  canvas.width = width; canvas.height = height;
  return createRenderer(gl, { ...spec, width, height });
}

/** A canvas that already went to WebGL cannot take a 2D context: a
 * new one takes its place, with its attributes (id, class, style),
 * and the old context is let go. */
function canvas2d(canvas: HTMLCanvasElement): HTMLCanvasElement {
  if (canvas.getContext("2d") !== null) return canvas;
  const next = document.createElement("canvas");
  for (const a of Array.from(canvas.attributes))
    next.setAttribute(a.name, a.value);
  canvas.replaceWith(next);
  release(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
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
        raf = nextFrame(tick); };
      m.stop(); raf = nextFrame(tick);
    },
    stop() { if (raf) stopFrame(raf); raf = 0; },
    dispose() { m.stop(); m.draw = () => {}; } };
  if (!verdict.ok) return { ...m, reason: verdict.reason };
  canvas.width = spec.width; canvas.height = spec.height;
  const got = o.forceStill ? { why: "WebGL2 was switched off" }
    : tryGl(canvas, spec);
  if ("why" in got) return toStill(m, spec, got.why);
  m.mode = "webgl";
  let r = share() < 1 ? shared(got.gl, canvas, spec) : got.r;
  if (r !== got.r) got.r.dispose();
  let at = 0;
  m.draw = (t) => { at = t; last = r.draw(t); };
  const off = onStep(() => {
    r.dispose(); r = shared(got.gl, canvas, spec); last = r.draw(at);
  });
  m.dispose = () => {
    off(); m.stop(); m.draw = () => {}; r.dispose(); release(got.gl);
  };
  return m;
}

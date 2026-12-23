// mountFeedback: the feedback loop on a canvas, on the GPU when WebGL2
// and float targets are there, else on the CPU engine (slower, the
// same picture). A bad setting or size is refused with a reason and
// nothing is drawn.
import { checkFeedback, checkSegments, FEEDBACK, FeedbackSim,
  type FeedbackParams, type Segment } from "./feedback";
import { GlFeedback } from "./feedback-gl";

export interface FeedbackOptions { width: number; height: number;
  source?: CanvasImageSource | null; params?: Partial<FeedbackParams>;
  forceCpu?: boolean }
export interface Feedback {
  canvas: HTMLCanvasElement;
  mode: "webgl" | "cpu" | "refused";
  reason: string | null;
  /** Advances one frame with the pointer segments drawn in it. */
  step(segs?: readonly Segment[]): void;
  setParams(p: Partial<FeedbackParams>): string | null;
  setSource(s: CanvasImageSource | null): void;
  reset(): void;
  /** RGBA bytes of the shown frame, top row first. */
  read(): Uint8ClampedArray;
  /** Gives the GPU back; nothing is drawn after. Safe to repeat. */
  dispose(): void;
}
export const MAX_SIDE = 2048;

function floats(s: CanvasImageSource | null, w: number,
  h: number): Float32Array | null {
  if (!s) return null;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  x.drawImage(s, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  const out = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++)
    for (let k = 0; k < 3; k++) out[i * 3 + k] = d[i * 4 + k]! / 255;
  return out;
}

function refused(canvas: HTMLCanvasElement, reason: string): Feedback {
  const no = () => { /* nothing is drawn */ };
  return { canvas, mode: "refused", reason, step: no, reset: no,
    setParams: () => reason, setSource: no,
    dispose: no, read: () => new Uint8ClampedArray(0) };
}

function refusal(o: FeedbackOptions, p: FeedbackParams): string | null {
  const { width: w, height: h } = o;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1
    || w > MAX_SIDE || h > MAX_SIDE)
    return `size ${w} x ${h} is outside 1 to ${MAX_SIDE}`;
  return checkFeedback(p);
}

/** The GPU loop if it can run, else the canvas the CPU loop draws to. */
function engine(canvas: HTMLCanvasElement, o: FeedbackOptions) {
  const { width: w, height: h } = o;
  let gpu: GlFeedback | null = null;
  let why: string | null = o.forceCpu ? "the CPU engine was asked for"
    : null;
  try { if (!o.forceCpu) gpu = new GlFeedback(canvas, w, h); }
  catch (e) {
    why = (e as Error).message;
    // A canvas keeps its context after the engine failed: give it back.
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")
      ?.loseContext();
  }
  let shown = canvas;
  if (!gpu && !canvas.getContext("2d")) {
    shown = document.createElement("canvas");
    shown.width = w; shown.height = h;
    canvas.replaceWith(shown);
  }
  return { gpu, why, shown };
}

export function mountFeedback(canvas: HTMLCanvasElement,
  o: FeedbackOptions): Feedback {
  const { width: w, height: h } = o;
  let p: FeedbackParams = { ...FEEDBACK, ...o.params };
  const bad = refusal(o, p);
  if (bad) return refused(canvas, bad);
  canvas.width = w; canvas.height = h;
  const { gpu, why, shown } = engine(canvas, o);
  const sim = new FeedbackSim(w, h);
  let flat = floats(o.source ?? null, w, h);
  gpu?.setSource((o.source ?? null) as TexImageSource | null);
  let gone = false;
  const cpuFrame = (segs: readonly Segment[]) => {
    sim.step(flat, segs, p);
    const px = new Uint8ClampedArray(sim.frame(flat, p));
    shown.getContext("2d")!.putImageData(new ImageData(px, w, h), 0, 0);
  };
  return {
    canvas: shown, mode: gpu ? "webgl" : "cpu", reason: gpu ? null : why,
    step(segs = []) {
      const e = checkSegments(segs);
      if (e) throw new Error(e);
      if (gone) return;
      if (gpu) gpu.frame(segs, p); else cpuFrame(segs);
    },
    setParams(n) {
      const next = { ...p, ...n }, err = checkFeedback(next);
      if (!err) p = next;
      return err;
    },
    setSource(s) {
      flat = floats(s, w, h);
      gpu?.setSource(s as TexImageSource | null);
    },
    reset() { sim.reset(); gpu?.reset(); },
    dispose() {
      if (!gone) gpu?.dispose();
      gone = true;
    },
    read: () => gpu ? gpu.read()
      : shown.getContext("2d")!.getImageData(0, 0, w, h).data,
  };
}

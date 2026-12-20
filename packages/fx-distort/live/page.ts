// The page harness for the tests and the proof run: stacks with one
// distortion on a picture, and the feedback engine stepped by a script.
// Exposed as window.LIVE. The picture is a ramp (red is u, green is v)
// so a pixel's colour says where the effect read from.
import { mountStack, ensureBuiltins, type Mounted }
  from "@payroll/marketing-layer-stack";
import { registerDistort, mountFeedback, FEEDBACK, LIGHT_TRAIL,
  type Feedback, type FeedbackParams, type Segment } from "../src/index";
import { duskScene } from "../../layer-stack/live/scenes";

function ramp(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!, img = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j * w + i) * 4;
    img.data.set([Math.round(255 * (i + 0.5) / w),
      Math.round(255 * (1 - (j + 0.5) / h)), 64, 255], o);
  }
  x.putImageData(img, 0, 0);
  return c;
}
const pic = (name: string, w: number, h: number): HTMLCanvasElement =>
  name === "dusk" ? duskScene() : ramp(w, h);

function pixels(c: HTMLCanvasElement): number[] {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return Array.from(x.getImageData(0, 0, k.width, k.height).data);
}

type Use = { id: string; params?: Record<string, number | number[]> };
function mount(effects: Use[], t: number, w: number, h: number,
  name = "ramp", still = false): Mounted {
  ensureBuiltins(); registerDistort();
  const c = document.createElement("canvas");
  document.body.appendChild(c);
  const m = mountStack(c, { width: w, height: h, layers: [
    { id: "p", source: { kind: "image", image: pic(name, w, h) },
      sizing: { fit: "fill" }, effects }] }, { forceStill: still });
  m.draw(t);
  return m;
}

/** One effect on the ramp (or a scene): mode and every pixel. */
function warp(effects: Use[], t: number, w: number, h: number,
  name = "ramp") {
  const m = mount(effects, t, w, h, name);
  return { mode: m.mode, reason: m.reason, w: m.canvas.width,
    px: pixels(m.canvas) };
}
function warpPng(effects: Use[], t: number, w: number, h: number,
  name = "dusk") {
  const m = mount(effects, t, w, h, name);
  return { mode: m.mode, png: m.canvas.toDataURL("image/png") };
}

let fb: Feedback | null = null;
type Run = { w: number; h: number; frames: number; name: string | null;
  params?: Partial<FeedbackParams>; preset?: "feedback" | "trail";
  cpu?: boolean; segs: Segment[][] };
function start(o: Run): { mode: string; reason: string | null } {
  const c = document.createElement("canvas");
  document.body.appendChild(c);
  const base = o.preset === "trail" ? LIGHT_TRAIL : FEEDBACK;
  fb = mountFeedback(c, { width: o.w, height: o.h,
    source: o.name ? pic(o.name, o.w, o.h) : null,
    params: { ...base, ...o.params }, forceCpu: o.cpu ?? false });
  return { mode: fb.mode, reason: fb.reason };
}
const lum = (d: ArrayLike<number>): number => {
  let s = 0;
  for (let i = 0; i < d.length; i += 4) s += d[i]! + d[i + 1]! + d[i + 2]!;
  return s / (d.length / 4) / 3 / 255;
};
/** All the frames in a run; the mean brightness of each, the last
 * frame's pixels. */
function feedbackRun(o: Run) {
  const s = start(o), means: number[] = [];
  for (let f = 0; f < o.frames; f++) {
    fb!.step(o.segs[f] ?? []);
    means.push(lum(fb!.read()));
  }
  return { ...s, means, w: o.w, px: Array.from(fb!.read()) };
}
const nextPng = (segs: Segment[]): string => {
  fb!.step(segs);
  return fb!.canvas.toDataURL("image/png");
};

async function grab(url: string): Promise<Uint8ClampedArray> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0);
  return x.getImageData(0, 0, c.width, c.height).data;
}
/** Mean absolute channel difference (0 to 255) of two PNG frames. */
async function meanDiff(a: string, b: string): Promise<number> {
  const [p, q] = [await grab(a), await grab(b)];
  let sum = 0;
  for (let i = 0; i < p.length; i += 4)
    sum += Math.abs(p[i]! - q[i]!) + Math.abs(p[i + 1]! - q[i + 1]!)
      + Math.abs(p[i + 2]! - q[i + 2]!);
  return sum / (p.length / 4) / 3;
}
/** Share of pixels that are black (0 to 1): cracks seen from above. */
async function darkShare(url: string): Promise<number> {
  const d = await grab(url);
  let n = 0;
  for (let i = 0; i < d.length; i += 4)
    if (d[i]! + d[i + 1]! + d[i + 2]! < 12) n++;
  return n / (d.length / 4);
}

(globalThis as unknown as { LIVE: unknown }).LIVE = { warp, warpPng,
  feedbackRun, start, nextPng, meanDiff, darkShare };

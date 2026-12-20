// The page harness: builds stacks from small descriptions (pictures
// named, not passed), mounts them with the real code and reads the
// canvas back. Exposed as window.LIVE for the tests and the proof run.
import { mountStack, registerEffect, ensureBuiltins, type Mounted,
  type MountOptions, type SourceSpec, type StackSpec, type LayerSpec,
  type MaskSpec } from "../src/index";
import { duskScene, halfMask, movie, quad, ramp, spot } from "./scenes";

type NamedSource = SourceSpec | { kind: "image"; name: string }
  | { kind: "video"; name: "movie" };
type D = Omit<MaskSpec, "source"> & { source: NamedSource };
type DLayer = Omit<LayerSpec, "source" | "mask"> & {
  source: NamedSource; mask?: D };
type DStack = Omit<StackSpec, "layers"> & { layers: DLayer[] };

const PICS: Record<string, () => HTMLCanvasElement> = {
  dusk: duskScene, quad, half: halfMask, ramp, spot };
let video: HTMLVideoElement | null = null;

function hydrate(s: NamedSource): SourceSpec {
  if (s.kind === "image" && "name" in s) return { kind: "image",
    image: PICS[s.name]!() };
  if (s.kind === "video" && "name" in s) return { kind: "video",
    video: video! };
  return s as SourceSpec;
}

const toStack = (d: DStack): StackSpec => ({ ...d, layers:
  d.layers.map((l) => {
    const { mask, ...rest } = l;
    return { ...rest, source: hydrate(l.source),
      ...(mask ? { mask: { ...mask, source: hydrate(mask.source) } } : {}) };
  }) });

let current: Mounted | null = null;

function pixels(c: HTMLCanvasElement): number[] {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return Array.from(x.getImageData(0, 0, k.width, k.height).data);
}

function mount(d: DStack, t = 0, o: MountOptions = {}) {
  ensureBuiltins();
  const c = document.createElement("canvas");
  document.body.appendChild(c);
  const m = mountStack(c, toStack(d), o);
  m.draw(t);
  current = m;
  return { mode: m.mode, reason: m.reason, passes: m.passes(),
    w: m.canvas.width, h: m.canvas.height,
    px: m.mode === "refused" ? [] : pixels(m.canvas) };
}

/** The same, with `getContext("webgl2")` answering null. */
function mountNoGl(d: DStack, t = 0) {
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement,
    k: string, ...a: unknown[]) {
    return k === "webgl2" ? null
      : (get as (...x: unknown[]) => unknown).call(this, k, ...a);
  } as never;
  try { return mount(d, t); }
  finally { HTMLCanvasElement.prototype.getContext = get; }
}

/** A canvas that already went to WebGL, then asked for a still. */
function mountAfterGl(d: DStack) {
  ensureBuiltins();
  const c = document.createElement("canvas");
  document.body.appendChild(c);
  c.getContext("webgl2");
  const m = mountStack(c, toStack(d), { forceStill: true });
  return { mode: m.mode, replaced: m.canvas !== c,
    attached: document.body.contains(m.canvas), px: pixels(m.canvas) };
}

/** Mounts and returns the frame as a PNG, not pixels (big canvases). */
function mountPng(d: DStack, o: MountOptions = {}, noGl = false) {
  const get = HTMLCanvasElement.prototype.getContext;
  if (noGl) HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement, k: string, ...a: unknown[]) {
    return k === "webgl2" ? null
      : (get as (...x: unknown[]) => unknown).call(this, k, ...a);
  } as never;
  try {
    ensureBuiltins();
    const c = document.createElement("canvas");
    document.body.appendChild(c);
    const m = mountStack(c, toStack(d), o);
    m.draw(0);
    current = m;
    return { mode: m.mode, reason: m.reason, passes: m.passes(),
      png: m.canvas.toDataURL("image/png") };
  } finally { HTMLCanvasElement.prototype.getContext = get; }
}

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

function png(): string { return current!.canvas.toDataURL("image/png"); }

function addFlipRed(): void {
  registerEffect({ id: "page-red-swap", label: "Swap red and blue",
    params: [], glsl: `vec4 fx(vec4 c, vec2 uv) {
  return vec4(c.b, c.g, c.r, c.a);
}` });
}

async function loadMovie(): Promise<boolean> {
  video = await movie();
  return video.readyState >= 2;
}

(globalThis as unknown as { LIVE: unknown }).LIVE = { mount, mountNoGl,
  mountAfterGl, mountPng, meanDiff, png, addFlipRed,
  loadMovie };

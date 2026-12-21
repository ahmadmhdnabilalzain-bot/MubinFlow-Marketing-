// The page harness: builds stacks from small descriptions (pictures
// named, not passed), mounts them with the real code and reads the
// canvas back. Exposed as window.LIVE for the tests and the proof run.
import { mountStack, registerEffect, getEffect, ensureBuiltins,
  type Mounted,
  type MountOptions, type SourceSpec, type StackSpec, type LayerSpec,
  type MaskSpec } from "../src/index";
import { duskScene, halfMask, movie, pulse, quad, ramp, spot }
  from "./scenes";

type NamedSource = SourceSpec | { kind: "image"; name: string }
  | { kind: "video"; name: "movie" }
  | { kind: "canvas"; name: "pulse"; size?: number };
type D = Omit<MaskSpec, "source"> & { source: NamedSource };
type DLayer = Omit<LayerSpec, "source" | "mask"> & {
  source: NamedSource; mask?: D };
type DStack = Omit<StackSpec, "layers"> & { layers: DLayer[] };

const PICS: Record<string, () => HTMLCanvasElement> = {
  dusk: duskScene, quad, half: halfMask, ramp, spot };
let video: HTMLVideoElement | null = null;
let pulsing: ReturnType<typeof pulse> | null = null;

function hydrate(s: NamedSource): SourceSpec {
  if (s.kind === "image" && "name" in s) return { kind: "image",
    image: PICS[s.name]!() };
  if (s.kind === "video" && "name" in s) return { kind: "video",
    video: video! };
  if (s.kind === "canvas" && "name" in s) {
    pulsing = pulse(s.size ?? 64);
    return { kind: "canvas", canvas: pulsing.canvas,
      paint: pulsing.paint };
  }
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
  c.id = "hero"; c.className = "banner wide";
  c.setAttribute("style", "border: 3px solid red");
  c.setAttribute("aria-label", "Dubai");
  const gl = c.getContext("webgl2")!;
  const m = mountStack(c, toStack(d), { forceStill: true });
  return { mode: m.mode, replaced: m.canvas !== c,
    attached: document.body.contains(m.canvas), px: pixels(m.canvas),
    id: m.canvas.id, cls: m.canvas.className,
    style: m.canvas.getAttribute("style"),
    label: m.canvas.getAttribute("aria-label"),
    lost: gl.isContextLost() };
}

/** A plugged-in effect whose GLSL does not compile. */
function mountBroken(d: DStack) {
  ensureBuiltins();
  if (!getEffect("page-broken")) registerEffect({ id: "page-broken",
    label: "Broken", params: [], glsl: `vec4 fx(vec4 c, vec2 uv) {
  return nowhere(c);
}` });
  const c = document.createElement("canvas");
  document.body.appendChild(c);
  let threw: string | null = null, m: Mounted | null = null;
  try { m = mountStack(c, toStack(d)); m.draw(0); }
  catch (e) { threw = (e as Error).message; }
  return { threw, mode: m?.mode ?? null, reason: m?.reason ?? null,
    px: m && m.mode !== "refused" ? pixels(m.canvas) : [] };
}

/** Counts GL objects made and deleted across a mount and dispose. */
function mountDispose(d: DStack) {
  const P = WebGL2RenderingContext.prototype as unknown as
    Record<string, (...a: unknown[]) => unknown>;
  const kinds = ["Texture", "Program", "Framebuffer", "Shader"];
  const made: Record<string, number> = {}, gone: Record<string, number> = {};
  const orig: Record<string, (...a: unknown[]) => unknown> = {};
  for (const k of kinds) {
    made[k] = 0; gone[k] = 0;
    orig[`create${k}`] = P[`create${k}`]!;
    orig[`delete${k}`] = P[`delete${k}`]!;
    P[`create${k}`] = function (this: unknown, ...a: unknown[]) {
      made[k]!++; return orig[`create${k}`]!.apply(this, a); };
    P[`delete${k}`] = function (this: unknown, ...a: unknown[]) {
      gone[k]!++; return orig[`delete${k}`]!.apply(this, a); };
  }
  try {
    ensureBuiltins();
    const c = document.createElement("canvas");
    document.body.appendChild(c);
    const m = mountStack(c, toStack(d));
    m.draw(0);
    m.dispose();
    m.dispose();
    return { mode: m.mode, made, gone };
  } finally {
    for (const k of kinds) {
      P[`create${k}`] = orig[`create${k}`]!;
      P[`delete${k}`] = orig[`delete${k}`]!;
    }
  }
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

/** Draws the stack mounted last again at time t (a later frame). */
function redraw(t: number) {
  const m = current!;
  const before = pulsing?.paints() ?? 0;
  m.draw(t);
  return { px: pixels(m.canvas), painted: (pulsing?.paints() ?? 0)
    - before };
}

async function loadMovie(): Promise<boolean> {
  video = await movie();
  return video.readyState >= 2;
}

(globalThis as unknown as { LIVE: unknown }).LIVE = { mount, mountNoGl,
  mountAfterGl, mountBroken, mountDispose, mountPng, meanDiff, png, addFlipRed,
  loadMovie, redraw, paints: () => pulsing?.paints() ?? 0 };

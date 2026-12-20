// The page harness: builds a stack from a small description (pictures
// named, not passed), mounts it with the real stack and reads the
// canvas back. Exposed as window.LIVE for the tests and the proof run.
import { mountStack, type EffectUse, type Mounted, type MountOptions }
  from "@payroll/marketing-layer-stack";
import { registerBlurLens } from "../src/index";
import { clearSquare, dot, edge, photo, stripes } from "./scenes";

export type Pic = { name: string; w: number; h: number; x?: number;
  y?: number; r?: number; period?: number };
export type Desc = { w: number; h: number; pic: Pic;
  effects?: EffectUse[]; under?: string };

const make = (p: Pic): HTMLCanvasElement =>
  p.name === "dot" ? dot(p.w, p.h, p.x, p.y, p.r)
    : p.name === "edge" ? edge(p.w, p.h)
      : p.name === "stripes" ? stripes(p.w, p.h, p.period)
        : p.name === "clear" ? clearSquare(p.w, p.h)
          : photo(p.w, p.h);

function layers(d: Desc) {
  const fill = { fit: "fill" } as const;
  return [...(d.under ? [{ id: "under",
    source: { kind: "solid" as const, colour: d.under } }] : []),
  { id: "pic", source: { kind: "image" as const, image: make(d.pic) },
    sizing: fill, ...(d.effects ? { effects: d.effects } : {}) }];
}

function pixels(c: HTMLCanvasElement): number[] {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return Array.from(x.getImageData(0, 0, k.width, k.height).data);
}

function open(d: Desc, o: MountOptions = {}, noGl = false): Mounted {
  registerBlurLens();
  const get = HTMLCanvasElement.prototype.getContext;
  if (noGl) HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement, k: string, ...a: unknown[]) {
    return k === "webgl2" ? null
      : (get as (...x: unknown[]) => unknown).call(this, k, ...a);
  } as never;
  try {
    const c = document.createElement("canvas");
    document.body.appendChild(c);
    const m = mountStack(c, { width: d.w, height: d.h,
      layers: layers(d) }, o);
    m.draw(0);
    return m;
  } finally { HTMLCanvasElement.prototype.getContext = get; }
}

const read = (d: Desc, o: MountOptions = {}, noGl = false) => {
  const m = open(d, o, noGl);
  return { mode: m.mode, reason: m.reason, passes: m.passes(),
    w: m.canvas.width, h: m.canvas.height, px: pixels(m.canvas) };
};

/** The frame as a PNG (large canvases), with the mode that drew it. */
const png = (d: Desc, noGl = false) => {
  const m = open(d, {}, noGl);
  return { mode: m.mode, reason: m.reason, passes: m.passes(),
    png: m.canvas.toDataURL("image/png") };
};

/** Median milliseconds of a full frame, the GPU work waited for. */
function timeFrame(d: Desc, runs = 5): number {
  const m = open(d);
  const gl = m.canvas.getContext("webgl2")!;
  const one = new Uint8Array(4);
  const ms: number[] = [];
  for (let i = 0; i <= runs; i++) {
    const t = performance.now();
    m.draw(0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
    ms.push(performance.now() - t);
  }
  return ms.slice(1).sort((p, q) => p - q)[Math.floor(runs / 2)]!;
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

/** Luma spread and number of distinct red levels: 0 means blank. */
async function stats(url: string): Promise<{ sd: number;
  levels: number }> {
  const p = await grab(url);
  let s = 0, q = 0, n = 0;
  const seen = new Set<number>();
  for (let i = 0; i < p.length; i += 4) {
    const l = .2126 * p[i]! + .7152 * p[i + 1]! + .0722 * p[i + 2]!;
    s += l; q += l * l; n++; seen.add(p[i]!);
  }
  return { sd: Math.sqrt(Math.max(q / n - (s / n) ** 2, 0)),
    levels: seen.size };
}

(globalThis as unknown as { LIVE: unknown }).LIVE = { read, png,
  meanDiff, timeFrame, stats };

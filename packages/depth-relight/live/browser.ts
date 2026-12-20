// Helpers that run inside the page (bundled by esbuild). Nothing here
// goes through src/index.ts: that file also holds the fal planner, which
// is for node.
import { mountRelight, trackPointer } from "../src/mount";
import type { Relight } from "../src/mount";
import type {
  DepthMap, Light, MarketingRaster, Pointer, Settings,
} from "../src/types";

type Opts = Settings & { lights?: Light[] };
const raster = (a: number[], w: number, h: number): MarketingRaster =>
  ({ width: w, height: h, data: Float32Array.from(a) });
const depthOf = (a: number[], w: number, h: number): DepthMap =>
  ({ width: w, height: h, data: Float32Array.from(a) });

let canvas: HTMLCanvasElement | null = null;
let live: Relight | null = null;

/** Mounts once and keeps the canvas for later frames. */
function open(p: number[], d: number[], pointer: Pointer, lights: Light[],
  o: Opts, w: number, h: number): string {
  live?.stop();
  canvas?.remove();
  canvas = document.createElement("canvas");
  document.body.appendChild(canvas);
  live = mountRelight(canvas, raster(p, w, h), depthOf(d, w, h),
    { ...o, lights, pointer });
  return live.mode;
}

/** The picture now on the canvas, as RGBA8, top row first. */
function pixels(): number[] {
  const c = canvas!, k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return Array.from(x.getImageData(0, 0, k.width, k.height).data);
}

function frame(p: number[], d: number[], pointer: Pointer, lights: Light[],
  o: Opts, w: number, h: number): number[] {
  open(p, d, pointer, lights, o, w, h);
  return pixels();
}

/** Changes the live mount and returns the new picture as a data URL. */
function shot(pointer: Pointer, lights: Light[] | null, type: string):
string {
  live!.setPointer(pointer);
  if (lights) live!.setLights(lights);
  return canvas!.toDataURL(type, 0.92);
}

function noGl(): { mode: string } {
  const c = document.createElement("canvas");
  const real = c.getContext.bind(c) as (t: string, o?: unknown) => unknown;
  (c as unknown as { getContext: unknown }).getContext =
    (t: string, o?: unknown) => (t === "webgl2" ? null : real(t, o));
  const r = mountRelight(c, raster(new Array(16).fill(0.5), 2, 2),
    depthOf([0, 1, 0, 1], 2, 2), { lights: [] });
  return { mode: r.mode };
}

/** Real pointer events on the canvas move the picture. */
async function track(p: number[], d: number[], lights: Light[],
  o: Opts, w: number, h: number): Promise<number> {
  open(p, d, { x: 0, y: 0 }, lights, o, w, h);
  canvas!.style.cssText = "position:fixed;left:0;top:0;width:320px;"
    + "height:180px";
  const before = pixels();
  const stop = trackPointer(canvas!, live!, { ease: 0.5 });
  canvas!.dispatchEvent(new PointerEvent("pointermove",
    { clientX: 315, clientY: 90 }));
  await new Promise((r) => setTimeout(r, 700));
  stop();
  const after = pixels();
  let diff = 0;
  for (let i = 0; i < before.length; i++)
    diff += Math.abs(before[i]! - after[i]!);
  return diff / before.length;
}

Object.assign(globalThis, { LIVE: { frame, open, shot, noGl, track, pixels } });

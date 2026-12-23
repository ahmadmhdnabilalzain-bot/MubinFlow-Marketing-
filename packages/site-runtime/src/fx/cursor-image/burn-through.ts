// A halftone or dithered picture the cursor burns through to colour.
// The picture is the client's own. Touch burns where the finger lands;
// leaving clears the mask; reduced motion shows the colour picture and
// nothing moves. A canvas at working size keeps the cost inside the
// frame budget; the budget steps the work down when a phone is slow.
import type { Env } from "../../capabilities";
import { frameLoop, makeBudget } from "../../interact/budget";
import { watchMotion } from "../../interact/motion";
import { blendBurn, makeBurnMask } from "./burn-mask";
import { checkClientImages } from "./client-images";
import { renderVeil, type Raster, type VeilMode } from "./veil";

export interface BurnOptions {
  mode?: VeilMode;
  cell?: number;
  /** Burn radius in CSS px. */
  radius?: number;
  /** Working width of the raster in px (the cost lever). */
  work?: number;
  ink?: [number, number, number];
  paper?: [number, number, number];
}
export interface BurnThrough {
  dispose: () => void;
  /** "veil" burns, "colour" is the reduced-motion still. */
  state: "veil" | "colour";
  coverage: () => number;
  slow: () => boolean;
}

/** A slow phone burns only under a finger for this long; then the
 * mouse path is tried again, and the budget trips again if it is still
 * slow. (It used to stay stepped down for the life of the page.) */
export const SLOW_HOLD_MS = 4000;
export const stepDown = (since: number | null, now: number): boolean =>
  since !== null && now - since < SLOW_HOLD_MS;

export const burnWanted = (env: Env): boolean => !env.reducedMotion;

/** Mounts the burn on `host`: it fills `host` with one canvas. */
export async function mountBurnThrough(host: HTMLElement, src: string,
  env: Env, o: BurnOptions = {}): Promise<BurnThrough> {
  const ok = checkClientImages([src]);
  if (!ok.ok) throw new Error(ok.why);
  const img = await load(host.ownerDocument, ok.urls[0]!);
  const width = Math.min(o.work ?? 640, img.naturalWidth);
  const height = Math.round(width * img.naturalHeight / img.naturalWidth);
  const canvas = host.ownerDocument.createElement("canvas");
  canvas.width = width; canvas.height = height;
  Object.assign(canvas.style, { width: "100%", height: "100%",
    display: "block", touchAction: "pan-y" });
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, width, height);
  const colour = ctx.getImageData(0, 0, width, height);
  if (!burnWanted(env)) { // the colour picture, still
    return { state: "colour", coverage: () => 1, slow: () => false,
      dispose: () => canvas.remove() };
  }
  return live(host, canvas, ctx, colour, o);
}

function live(host: HTMLElement, canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D, colour: ImageData, o: BurnOptions):
BurnThrough {
  const { width, height } = colour;
  const veil = renderVeil(colour as unknown as Raster, { mode: o.mode
    ?? "halftone", cell: o.cell, ink: o.ink, paper: o.paper });
  const mask = makeBurnMask(width, height);
  const frame = ctx.createImageData(width, height);
  frame.data.set(veil.data);
  ctx.putImageData(frame, 0, 0);
  let last: { x: number; y: number } | null = null;
  let slow = false, slowAt: number | null = null;
  let box: { x0: number; y0: number; x1: number; y1: number } | null = null;
  const loop = frameLoop(() => {
    if (box) {
      blendBurn(frame.data, colour.data, veil.data, mask, width, height, box);
      ctx.putImageData(frame, 0, 0, box.x0, box.y0, box.x1 - box.x0 + 1,
        box.y1 - box.y0 + 1);
      box = null;
    }
    return false;
  }, makeBudget(8), () => { slow = true; slowAt = performance.now(); });
  // Read at each move: a host hidden at mount has no width yet.
  const shown = () => canvas.getBoundingClientRect().width || width;
  const radius = () => (o.radius ?? 56) * width / shown();
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * width / r.width,
      y: (e.clientY - r.top) * height / r.height };
  };
  const touchBox = (a: { x: number; y: number }, b = a) => {
    const pad = Math.ceil(radius()) + 2;
    const nb = { x0: Math.floor(Math.min(a.x, b.x) - pad),
      y0: Math.floor(Math.min(a.y, b.y) - pad),
      x1: Math.ceil(Math.max(a.x, b.x) + pad),
      y1: Math.ceil(Math.max(a.y, b.y) + pad) };
    box = box ? { x0: Math.min(box.x0, nb.x0), y0: Math.min(box.y0, nb.y0),
      x1: Math.max(box.x1, nb.x1), y1: Math.max(box.y1, nb.y1) } : nb;
  };
  let calm = false;
  const move = (e: PointerEvent) => {
    if (calm) return;
    if (slow && !stepDown(slowAt, performance.now())) {
      slow = false; slowAt = null; // fast again: the mouse burns too
    }
    if (slow && e.pointerType !== "touch") return;
    const p = at(e), from = last ?? p;
    mask.burnLine(from.x, from.y, p.x, p.y, radius());
    touchBox(from, p);
    last = p;
    loop.wake();
  };
  const leave = () => {
    last = null; mask.clear(); box = null;
    frame.data.set(veil.data);
    ctx.putImageData(frame, 0, 0);
  };
  // a finger lifts at once (and fires pointerleave with it), so a
  // touch burn lingers a moment, then clears; a mouse clears now
  let timer: ReturnType<typeof setTimeout> | undefined;
  const lift = (e: PointerEvent) => {
    clearTimeout(timer);
    if (calm) return;
    if (e.pointerType === "touch") timer = setTimeout(leave, 900);
    else leave();
  };
  const down = (e: PointerEvent) => {
    clearTimeout(timer); last = null; move(e);
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerleave", lift);
  canvas.addEventListener("pointerup", lift);
  // less motion asked for later: the colour picture, still
  const unwatch = watchMotion(host.ownerDocument?.defaultView, (on) => {
    calm = on; clearTimeout(timer);
    if (!on) return leave();
    mask.clear(); last = null; box = null;
    ctx.putImageData(colour, 0, 0);
  });
  return {
    state: "veil", coverage: () => mask.coverage(), slow: () => slow,
    dispose() {
      loop(); unwatch();
      clearTimeout(timer);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerleave", lift);
      canvas.removeEventListener("pointerup", lift);
      canvas.remove();
    },
  };
}

function load(doc: Document, src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const im = doc.createElement("img");
    im.crossOrigin = "anonymous";
    im.onload = () => res(im);
    im.onerror = () => rej(new Error(`picture did not load: ${src}`));
    im.src = src;
  });
}

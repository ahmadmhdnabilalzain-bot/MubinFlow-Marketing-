// The fallback when WebGL2 is not there: the same layers, sizing,
// opacity and blend modes on a 2D canvas, drawn once. Masks follow the
// mask's alpha (or luma); effects are left out, and the caller says so.
import { parseColour } from "./colour";
import { placeRect, type Size } from "./sizing";
import { textCanvas } from "./sources";
import type { BlendMode, LayerSpec, Sizing, SourceSpec, StackSpec }
  from "./types";

const OP: Record<BlendMode, GlobalCompositeOperation> = {
  normal: "source-over", multiply: "multiply", screen: "screen",
  overlay: "overlay", darken: "darken", lighten: "lighten",
  "color-dodge": "color-dodge", "color-burn": "color-burn",
  "hard-light": "hard-light", "soft-light": "soft-light",
  difference: "difference", exclusion: "exclusion", add: "lighter",
};

type Drawable = CanvasImageSource & { width: number; height: number };

function flat(cv: Size): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = cv.w; c.height = cv.h;
  return c;
}

/** One source, placed by its sizing, on a transparent canvas. */
function placed(s: SourceSpec, sz: Sizing | undefined, cv: Size):
HTMLCanvasElement {
  const c = flat(cv), x = c.getContext("2d")!;
  if (s.kind === "solid") {
    const k = parseColour(s.colour) ?? [0, 0, 0, 0];
    const r = placeRect(cv, cv, sz);
    x.save(); x.translate(r.cx, r.cy); x.rotate(r.rot);
    x.fillStyle = `rgba(${k[0] * 255},${k[1] * 255},${k[2] * 255},${k[3]})`;
    x.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
    x.restore();
    return c;
  }
  const d = (s.kind === "text" ? textCanvas(s)
    : s.kind === "video" ? s.video
    : s.kind === "canvas" ? (s.paint?.(0), s.canvas)
    : s.image) as Drawable;
  const w = (d as HTMLVideoElement).videoWidth || d.width;
  const h = (d as HTMLVideoElement).videoHeight || d.height;
  const r = placeRect({ w, h }, cv, sz);
  x.save(); x.translate(r.cx, r.cy); x.rotate(r.rot);
  x.drawImage(d, -r.w / 2, -r.h / 2, r.w, r.h);
  x.restore();
  return c;
}

function applyMask(c: HTMLCanvasElement, l: LayerSpec, cv: Size): void {
  const m = l.mask!;
  const mc = placed(m.source, m.sizing, cv);
  const mx = mc.getContext("2d")!;
  const img = mx.getImageData(0, 0, cv.w, cv.h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const luma = (d[i]! * .2126 + d[i + 1]! * .7152 + d[i + 2]! * .0722);
    const v = (m.mode === "luma" ? luma / 255 * d[i + 3]! : d[i + 3]!);
    d[i + 3] = m.invert ? 255 - v : v;
  }
  mx.putImageData(img, 0, 0);
  const x = c.getContext("2d")!;
  x.globalCompositeOperation = "destination-in";
  x.drawImage(mc, 0, 0);
}

/** Paints the stack once on `canvas` (which must be unset or 2D). */
export function paintStill(canvas: HTMLCanvasElement, s: StackSpec): void {
  const cv: Size = { w: s.width, h: s.height };
  canvas.width = cv.w; canvas.height = cv.h;
  const x = canvas.getContext("2d")!;
  x.clearRect(0, 0, cv.w, cv.h);
  const bg = s.background ?? "#000000";
  if (bg !== "transparent") { x.fillStyle = bg; x.fillRect(0, 0, cv.w, cv.h); }
  for (const l of s.layers) {
    if (l.visible === false) continue;
    const c = placed(l.source, l.sizing, cv);
    if (l.mask) applyMask(c, l, cv);
    x.globalAlpha = l.opacity ?? 1;
    x.globalCompositeOperation = OP[l.blend ?? "normal"];
    x.drawImage(c, 0, 0);
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = "source-over";
}

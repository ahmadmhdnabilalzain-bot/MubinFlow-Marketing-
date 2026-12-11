// Text contrast on the pixels behind the text, with colour.ts.
// WCAG 2.x thresholds: 4.5:1, or 3:1 for large text. The verdict
// uses the worse end of the pixels behind the text (5th percentile),
// not their average, so a busy picture cannot pass on a mean.
import { contrast, ratioText, rgbToHex } from "./colour";
import type { Image } from "./raster";
import type { Box, Element, Finding } from "./safe-types";

export const NORMAL_RATIO = 4.5;
export const LARGE_RATIO = 3;
const MAX_SAMPLES = 900;

export function neededRatio(e: Element): number {
  const px = e.sizePx ?? 0;
  return px >= 24 || (e.bold === true && px >= 19)
    ? LARGE_RATIO : NORMAL_RATIO;
}

/** The pixels under a box, on a grid of at most MAX_SAMPLES points.
 * Fully transparent pixels are left out. */
export function sampleHex(img: Image, b: Box): string[] {
  const x0 = Math.max(0, Math.floor(b.x)), y0 = Math.max(0, Math.floor(b.y));
  const x1 = Math.min(img.w, Math.ceil(b.x + b.w));
  const y1 = Math.min(img.h, Math.ceil(b.y + b.h));
  const n = Math.max(1, (x1 - x0) * (y1 - y0));
  const step = Math.max(1, Math.ceil(Math.sqrt(n / MAX_SAMPLES)));
  const out: string[] = [];
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const i = (y * img.w + x) * 4;
      if (img.data[i + 3]! === 0) continue;
      out.push(rgbToHex([img.data[i]!, img.data[i + 1]!,
        img.data[i + 2]!]));
    }
  }
  return out;
}

export type ContrastRead = { worst: number; need: number };

export function readContrast(img: Image, e: Element): ContrastRead | null {
  if (!e.colour) return null;
  const px = sampleHex(img, e.box);
  if (px.length === 0) return null;
  const r = px.map((h) => contrast(e.colour!, h)).sort((a, b) => a - b);
  const worst = r[Math.floor((r.length - 1) * 0.05)]!;
  return { worst, need: neededRatio(e) };
}

export function contrastFinding(e: Element, c: ContrastRead | null):
Finding | null {
  if (!e.colour) {
    return { element: e.id, rule: "input",
      message: `text "${e.id}" has no colour, so contrast is not checked` };
  }
  if (!c) {
    return { element: e.id, rule: "input",
      message: `text "${e.id}" sits on no pixels of the picture` };
  }
  if (c.worst >= c.need) return null;
  return { element: e.id, rule: "contrast",
    message: `text "${e.id}" has ${ratioText(c.worst)} against the `
      + `picture behind it; ${ratioText(c.need)} is needed` };
}

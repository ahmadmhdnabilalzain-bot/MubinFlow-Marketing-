// Match the weight of an Arabic run to a Latin one. Each run is drawn on
// a canvas at the same scale per em, the mean stroke thickness is read
// from the pixels, and the stroke offset that closes the gap is returned.
import { Path2D, createCanvas } from "@napi-rs/canvas";
import { binary, meanThickness, offsetInk } from "./measure";
import { pathOf } from "./paper";
import type { Outline } from "./text";

/** Pixels per em of the canvas the stems are measured on. */
const PX_PER_EM = 400;

export type WeightMatch = {
  /** Mean stem thickness as a fraction of the em. */
  latinStem: number; arabicStem: number;
  /** Total stroke width to add to the Arabic outline, in its own units
   *  (SVG: stroke the path in its fill colour with round joins). A
   *  negative number means the Arabic is the heavier: use a lighter cut. */
  offset: number; offsetEm: number;
  /** Arabic stem after the offset, over the Latin stem. */
  ratio: number; within: boolean;
};

/** Mean stem thickness of an outline as a fraction of its em, after
 *  every edge moves out (or, if negative, in) by `offsetEm` / 2. */
export function measureStem(o: Outline, offsetEm = 0): number {
  const k = PX_PER_EM / o.size, b = pathOf(o.d).bounds;
  const pad = Math.ceil(Math.abs(offsetEm) * PX_PER_EM) + 4;
  const w = Math.ceil(b.width * k) + pad * 2;
  const h = Math.ceil(b.height * k) + pad * 2;
  const ctx = createCanvas(w, h).getContext("2d");
  ctx.translate(pad - b.x * k, pad - b.y * k);
  ctx.scale(k, k);
  ctx.fillStyle = "#000";
  ctx.fill(new Path2D(o.d));
  const data = ctx.getImageData(0, 0, w, h).data;
  const g = binary({ png: Buffer.alloc(0), rgba: data, width: w,
    height: h });
  return meanThickness(offsetInk(g, (offsetEm * PX_PER_EM) / 2)) / PX_PER_EM;
}

/** The stroke offset that brings the Arabic mean stem within `tolerance`
 *  (default 5 %) of the Latin. A first estimate, then up to six secant
 *  steps against the real pixels, since a stroke does not thicken every
 *  shape by exactly its width. */
export function matchWeights(latin: Outline, arabic: Outline,
  tolerance = 0.05): WeightMatch {
  const l = measureStem(latin), a = measureStem(arabic);
  let em = l - a, got = measureStem(arabic, em), slope = 1;
  for (let i = 0; i < 6 && Math.abs(got / l - 1) > tolerance / 2; i++) {
    const next = em + (l - got) / slope;
    const nextGot = measureStem(arabic, next);
    if (nextGot !== got && next !== em) {
      slope = Math.max(0.2, (nextGot - got) / (next - em));
    }
    em = next; got = nextGot;
  }
  const ratio = got / l;
  return { latinStem: l, arabicStem: a, offsetEm: em,
    offset: em * arabic.size, ratio, within: Math.abs(ratio - 1) <= tolerance };
}

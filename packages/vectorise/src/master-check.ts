// The checks of a clean master, in code: against its picture, small,
// in print, its points, and look-alikes. Letters are read by a reader
// the caller gives; a symbol no reader looked at does not pass.
import { createCanvas, Path2D } from "@napi-rs/canvas";
import {
  bounds, counts, mirrored, overlapOf, ridgeWidths, thinLoss, toPng,
  type Mask,
} from "./mask";
import { GRID, MAX_NODES, type Master } from "./master";

/** Cleaning may straighten wobbles, round circles and even out the two
 * halves; that moves a few per cent of the ink. Under this share a part
 * was lost or invented. */
export const MIN_OVERLAY = 0.93;
export const LOOK_ALIKE = 0.85;

/** The master filled black on white, its ink box set on `box`. */
export function drawMaster(d: string, w: number, h: number,
  box: { x0: number; y0: number; w: number; h: number },
  own = inkBox(d)): Mask {
  const x = createCanvas(w, h).getContext("2d");
  x.translate(box.x0, box.y0);
  x.scale(box.w / own.w, box.h / own.h);
  x.translate(-own.x0, -own.y0);
  x.fill(new Path2D(d), "evenodd");
  const px = x.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = px[i * 4 + 3]! >= 128 ? 1 : 0;
  return { w, h, d: out };
}

// One drawing is measured for every size and look-alike: remember it.
const boxes = new Map<string, ReturnType<typeof measure>>();
function inkBox(d: string) {
  const known = boxes.get(d);
  if (known) return known;
  if (boxes.size >= 500) boxes.clear();
  const box = measure(d);
  boxes.set(d, box);
  return box;
}

function measure(d: string) {
  const s = 8, c = createCanvas(GRID * s, GRID * s).getContext("2d");
  c.scale(s, s);
  c.fill(new Path2D(d), "evenodd");
  const px = c.getImageData(0, 0, GRID * s, GRID * s).data;
  const m = new Uint8Array(GRID * s * GRID * s);
  for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3]! >= 128 ? 1 : 0;
  const b = bounds({ w: GRID * s, h: GRID * s, d: m });
  return { x0: b.x0 / s, y0: b.y0 / s, w: b.w / s, h: b.h / s };
}

/** The mark alone at `px` pixels, one pixel of air around it. */
export function atSize(d: string, px: number): Mask {
  const b = inkBox(d), k = (px - 2) / Math.max(b.w, b.h);
  return drawMaster(d, px, px, { x0: (px - b.w * k) / 2,
    y0: (px - b.h * k) / 2, w: b.w * k, h: b.h * k }, b);
}

/** A silhouette on a 64 pixel square, for look-alikes. */
export const silhouette = (d: string): Mask => atSize(d, 64);

/** A mark to stay unlike: our own path, or a rival's picture shapes. */
export type Other = { id: string } & ({ d: string } | { shapes: Mask[] });

export function lookAlikes(d: string, others: Other[]): string[] {
  const mine = silhouette(d);
  return others.flatMap((o) => {
    const theirs = "d" in o ? [silhouette(o.d)] : o.shapes;
    const near = Math.max(...theirs.flatMap((t) =>
      [overlapOf(mine, t), overlapOf(mine, mirrored(t))]));
    return near >= LOOK_ALIKE
      ? [`looks like ${o.id} (${Math.round(near * 100)}% the same)`] : [];
  });
}

function sizeFaults(master: Master, picture: Mask): string[] {
  const want = counts(picture), out: string[] = [];
  for (const px of [32, 16]) {
    const got = counts(atSize(master.d, px));
    if (got.shapes !== want.shapes) {
      out.push(`${px} px: ${got.shapes} shapes read, not ${want.shapes}`);
    }
    if (px === 32 && got.holes !== want.holes) {
      out.push(`32 px: ${got.holes} openings read, not ${want.holes}`);
    }
  }
  // 0.25 mm at a 10 mm print is a fortieth of the mark
  const big = atSize(master.d, 402);
  if (thinLoss(big, 10) > 0.03) {
    out.push("print: parts thinner than 0.25 mm at 10 mm");
  }
  return out;
}

/** A mark whose usual width is under this share of its larger side is
 * drawn in strokes; wider ink is a solid shape and has no line weight. */
const STROKE_UNDER = 0.16;
/** Of a stroke mark's length, this share keeps within a fifth of the
 * usual width; ends, corners and joins take the rest. */
const EVEN_SHARE = 0.75;

function weightFaults(master: Master): string[] {
  const widths = ridgeWidths(atSize(master.d, 402)).sort((a, b) => a - b);
  const usual = widths[widths.length >> 1] ?? 0;
  if (usual >= 400 * STROKE_UNDER) return [];
  const near = widths.filter((w) => Math.abs(w - usual) <= usual * 0.2);
  return near.length >= widths.length * EVEN_SHARE ? []
    : [`strokes of uneven weight: ${Math.round(100 * near.length
      / widths.length)}% of their length is one width, ${EVEN_SHARE * 100
    }% asked`];
}

export type Read = (png: Buffer) => Promise<string>;

export async function checkMaster(input: {
  master: Master; picture: Mask; read: Read;
  others: Other[];
}): Promise<{ faults: string[]; overlay: number }> {
  const { master, picture, read } = input;
  const drawn = drawMaster(master.d, picture.w, picture.h, bounds(picture));
  const overlay = overlapOf(drawn, picture);
  const faults: string[] = [];
  if (overlay < MIN_OVERLAY) {
    faults.push(`the master differs from its picture: ${Math.round(overlay
      * 100)}% the same, ${MIN_OVERLAY * 100}% asked`);
  }
  const a = counts(drawn), b = counts(picture);
  if (a.shapes !== b.shapes || a.holes !== b.holes) {
    faults.push("a shape or an opening of the picture was lost or added");
  }
  if (master.nodes > MAX_NODES) faults.push(`${master.nodes} points`);
  faults.push(...sizeFaults(master, picture), ...weightFaults(master));
  const letters = (await read(toPng(atSize(master.d, 512)))).trim();
  if (letters) faults.push(`letters read in the symbol: "${letters}"`);
  faults.push(...lookAlikes(master.d, input.others));
  return { faults, overlay };
}

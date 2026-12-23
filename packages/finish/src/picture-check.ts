// After encoding: the brand colours and the text edges of the file
// are held against the lossless picture it was made from, scaled the
// same way, so what is measured is what the encoder did. Pure maths
// on raw pixels; ffmpeg only decodes.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { scaleTo } from "./picture-encode";
import type {
  BrandColour, ColourCheck, PictureBounds,
} from "./picture-types";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);

/** The bounds, as the product's judgement: 3 on the CIE76 scale is
 * about what an eye notices on a flat patch; an edge that keeps 85
 * percent of its strength reads as sharp. */
export const DEFAULT_BOUNDS: PictureBounds = {
  colourDeltaE: 3, edgeKept: 0.85, edgeError: 14 };

/** A file as raw RGB at a size (scaled the way the encoder scales). */
export async function rawRgb(file: string, w: number, h: number,
  scale: boolean): Promise<Buffer> {
  const vf = (scale ? scaleTo(w, h) + "," : "") + "format=rgb24";
  const args = ["-v", "error", "-i", file, "-vf", vf, "-frames:v", "1",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-"];
  const r = await exec("ffmpeg", args, { encoding: "buffer",
    maxBuffer: 1 << 29, ...ffLimit("ffmpeg", args) });
  return r.stdout as Buffer;
}

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const f3 = (t: number) => t > 216 / 24389 ? Math.cbrt(t)
  : (24389 / 27 * t + 16) / 116;

/** sRGB (0..255) to CIE L*a*b*, D65. */
export function lab(r: number, g: number, b: number): number[] {
  const [R, G, B] = [lin(r), lin(g), lin(b)] as [number, number, number];
  const x = f3((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047);
  const y = f3(0.2126729 * R + 0.7151522 * G + 0.072175 * B);
  const z = f3((0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a: number[], b: number[]) =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const hex = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16));

/** Pixels of a flat patch of one colour: all of the 5x5 around them
 * within a few levels of the colour, so no edge pixel is counted. */
function flat(ref: Buffer, w: number, h: number, c: number[]): number[] {
  const near = (i: number) => [0, 1, 2].every((k) =>
    Math.abs(ref[i * 3 + k]! - c[k]!) <= 6);
  const out: number[] = [];
  for (let y = 2; y < h - 2; y += 2) {
    for (let x = 2; x < w - 2; x += 2) {
      let all = true;
      for (let dy = -2; dy <= 2 && all; dy += 2) {
        for (let dx = -2; dx <= 2 && all; dx += 2) {
          all = near((y + dy) * w + x + dx);
        }
      }
      if (all) out.push(y * w + x);
    }
  }
  return out;
}

const luma = (b: Buffer, i: number) =>
  0.299 * b[i * 3]! + 0.587 * b[i * 3 + 1]! + 0.114 * b[i * 3 + 2]!;
const grad = (b: Buffer, w: number, x: number, y: number) =>
  Math.abs(luma(b, y * w + x + 1) - luma(b, y * w + x - 1))
  + Math.abs(luma(b, (y + 1) * w + x) - luma(b, (y - 1) * w + x));

/** How much of the strong edges (text, rules) survived, and how far
 * their luminance moved. */
function edges(ref: Buffer, enc: Buffer, w: number, h: number) {
  let a = 0; let b = 0; let err = 0; let n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const g = grad(ref, w, x, y);
      if (g < 96) continue;
      a += g; b += Math.min(grad(enc, w, x, y), g * 1.2); n++;
      err += Math.abs(luma(enc, y * w + x) - luma(ref, y * w + x));
    }
  }
  return n === 0 ? { kept: 1, error: 0 }
    : { kept: b / a, error: err / n };
}

/** The colour check of an encoded file against its lossless source. */
export async function colourCheck(source: string, encoded: string,
  w: number, h: number, brand: BrandColour[],
  bounds: Partial<PictureBounds> = {}): Promise<ColourCheck> {
  const lim = { ...DEFAULT_BOUNDS, ...bounds };
  const ref = await rawRgb(source, w, h, true);
  const enc = await rawRgb(encoded, w, h, false);
  if (ref.length !== enc.length) return { ok: false, maxDeltaE: 0,
    edgeKept: 0, edgeError: 0, brand: [], problems: [
      "the file and its source differ in size"] };
  const problems: string[] = [];
  const rows = brand.map((c) => {
    const at = flat(ref, w, h, hex(c.hex));
    const d = at.length === 0 ? 0 : at.reduce((s, i) => s + dE(
      lab(ref[i * 3]!, ref[i * 3 + 1]!, ref[i * 3 + 2]!),
      lab(enc[i * 3]!, enc[i * 3 + 1]!, enc[i * 3 + 2]!)), 0) / at.length;
    if (d > lim.colourDeltaE) problems.push(`${c.name} (${c.hex}) moved `
      + `${d.toFixed(2)} on the colour scale; the bound is `
      + `${lim.colourDeltaE}`);
    return { name: c.name, pixels: at.length, deltaE: d };
  });
  const e = edges(ref, enc, w, h);
  if (e.kept < lim.edgeKept) problems.push(`text edges kept `
    + `${(e.kept * 100).toFixed(0)} percent of their strength; the `
    + `bound is ${lim.edgeKept * 100}`);
  if (e.error > lim.edgeError) problems.push(`text edges moved `
    + `${e.error.toFixed(1)} levels; the bound is ${lim.edgeError}`);
  return { ok: problems.length === 0, maxDeltaE: Math.max(0,
    ...rows.map((r) => r.deltaE)), edgeKept: e.kept, edgeError: e.error,
  brand: rows, problems };
}

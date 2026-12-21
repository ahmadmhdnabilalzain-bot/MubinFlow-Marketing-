// A colour key for a real screen: pulls the screen colour out of a
// shot and puts the subject over a flat colour. It is for footage
// shot on a green, blue or other plain screen; it is not a cutout of
// a subject from any background (that needs a model, see refuse.ts).
// `keyCoverage` measures how much of a frame is the screen colour, so
// a shot with no screen is refused instead of keyed into mush.
import { z } from "zod";
import { rgbAt } from "./ff";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/,
  'a colour such as "#00ff00"');

export const keySchema = z.strictObject({
  /** The screen colour. */
  colour: hex.default("#00ff00"),
  /** How far from the screen colour still counts as screen. */
  similarity: z.number().min(0.02).max(0.5).default(0.15),
  /** The soft edge between screen and subject. */
  blend: z.number().min(0).max(0.5).default(0.05),
  /** Take the screen's colour cast off the subject's edges. */
  despill: z.boolean().default(true),
  /** What shows where the screen was: a flat colour. */
  behind: hex.default("#000000"),
});
export type Key = z.infer<typeof keySchema>;

const rgb = (h: string) => [1, 3, 5].map((i) =>
  parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

/** BT.601 chroma of a colour, 0 to 255 each. */
const uv = (r: number, g: number, b: number): [number, number] => [
  128 - 0.169 * r - 0.331 * g + 0.5 * b,
  128 + 0.5 * r - 0.419 * g - 0.081 * b];

/** The FFmpeg despill type for a screen colour, if it has one. */
function spill(k: Key): "green" | "blue" | null {
  const [r, g, b] = rgb(k.colour);
  if (g > r && g >= b) return "green";
  if (b > r && b > g) return "blue";
  return null;
}

/** The filter graph: the label `from` keyed over a flat colour, out
 * as `to`. The canvas gives the size and the rate. */
export function keyGraph(k: Key, c: { width: number; height: number;
  fps: number }, from: string, to: string): string {
  const s = spill(k);
  const fix = k.despill && s ? `,format=gbrap,despill=type=${s}` : "";
  return `[${from}]chromakey=color=0x${k.colour.slice(1)}:similarity=`
    + `${k.similarity}:blend=${k.blend}${fix}[kk];color=c=0x`
    + `${k.behind.slice(1)}:s=${c.width}x${c.height}:r=${c.fps}[bg];`
    + `[bg][kk]overlay=shortest=1:format=auto,setsar=1[${to}]`;
}

/** The share (0 to 1) of a frame at second `t` that is the screen
 * colour, by the same chroma distance FFmpeg's key uses. */
export async function keyCoverage(file: string, t: number,
  k: Pick<Key, "colour" | "similarity">): Promise<number> {
  const w = 160;
  const h = 90;
  const px = await rgbAt(file, t, w, h);
  const [ku, kv] = uv(...rgb(k.colour));
  let n = 0;
  for (let i = 0; i < w * h; i++) {
    const [u, v] = uv(px[i * 3] ?? 0, px[i * 3 + 1] ?? 0,
      px[i * 3 + 2] ?? 0);
    const d = Math.sqrt(((u - ku) ** 2 + (v - kv) ** 2)
      / (2 * 255 * 255));
    if (d <= k.similarity) n++;
  }
  return n / (w * h);
}

/** A screen is there when this share of the frame is its colour. */
export const MIN_SCREEN = 0.08;

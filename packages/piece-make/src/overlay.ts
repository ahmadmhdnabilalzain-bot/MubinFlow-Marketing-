// Text and captions: drawn by motion-html on black and screened over
// the picture (black adds nothing), on a darkened band so the words
// read on any picture. Arabic keeps its joined letter forms because
// motion-html splits by word, never by letter.
import { rgbTo709 } from "../../../tools/lib/rec709.mjs";
import { brandTokens, captions, kineticType, renderPiece, type Cue,
  type Format } from "@payroll/marketing-motion-html";
import type { BrandInput } from "@payroll/marketing-motion-html";
import { ffmpeg } from "./ff";

export interface Canvas { width: number; height: number; fps: number }

/** The motion-html format nearest to the canvas's shape. */
export function formatOf(c: Canvas): Format {
  const r = c.height / c.width;
  return r > 1.3 ? "9:16" : r < 0.8 ? "16:9" : "1:1";
}

const onBlack = (b: BrandInput): BrandInput => ({ ...b,
  colours: { ...b.colours, ground: "#000000" } });

/** Cover-fit of the motion-html frame to the canvas. */
const fit = (c: Canvas) => `scale=${c.width}:${c.height}:`
  + `force_original_aspect_ratio=increase,crop=${c.width}:${c.height}`;

/** A moving text clip on black, `seconds` long. */
export async function renderText(text: string, seconds: number,
  brand: BrandInput, c: Canvas, out: string): Promise<string> {
  const tokens = brandTokens.parse(onBlack(brand));
  const piece = kineticType(tokens, { text, duration: seconds });
  await renderPiece(piece, onBlack(brand), { out, format: formatOf(c),
    fps: c.fps, quality: "draft", work: `${out}.work` });
  return out;
}

/** A caption clip on black: one cue at a time, `seconds` long. */
export async function renderCaptions(cues: Cue[], seconds: number,
  brand: BrandInput, c: Canvas, out: string): Promise<string> {
  const tokens = brandTokens.parse(onBlack(brand));
  const piece = captions(tokens, { cues, duration: seconds });
  await renderPiece(piece, onBlack(brand), { out, format: formatOf(c),
    fps: c.fps, quality: "draft", work: `${out}.work` });
  return out;
}

export interface Band { y: number; h: number; alpha: number }

/** `over` screened onto `base` for `seconds`, over a darkened band. */
export async function screen(base: string, over: string, out: string,
  seconds: number, c: Canvas, band: Band): Promise<void> {
  const y = Math.round(c.height * band.y);
  const h = Math.round(c.height * band.h);
  // Screened in RGB: a screen on the planes of a YUV picture lifts both
  // chroma planes and casts the whole film magenta.
  const f = `[0:v]drawbox=x=0:y=${y}:w=iw:h=${h}:color=black@${band.alpha}`
    + `:t=fill,format=gbrp[b];[1:v]${fit(c)},tpad=stop_mode=clone:`
    + `stop_duration=2,format=gbrp[t];`
    + `[b][t]blend=all_mode=screen:shortest=1,${rgbTo709()}[o]`;
  await ffmpeg(["-i", base, "-i", over, "-filter_complex", f, "-map",
    "[o]", "-t", String(seconds), "-an", "-c:v", "libx264", "-preset",
    "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", out]);
}

/** Where text and captions sit, as shares of the canvas height. */
export const TEXT_BAND: Band = { y: 0.34, h: 0.3, alpha: 0.9 };
export const CAPTION_BAND: Band = { y: 0.74, h: 0.14, alpha: 0.55 };

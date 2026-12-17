// A film as the pictures a model can read (LEDGER 4na, 4nb): frames
// cut with FFmpeg, each named with its time. A still is one frame.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cutFrames } from "@payroll/marketing-viewer-frames";
import type { Part } from "./claude";

export const FILM_FRAMES = 8;
const STILLS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const FILMS = new Set([".mp4", ".mov", ".webm"]);
const BINS = { ffmpeg: "ffmpeg", ffprobe: "ffprobe" };

export const isFilmFile = (f: string) =>
  FILMS.has(path.extname(f).toLowerCase());
export const isStillFile = (f: string) =>
  STILLS.has(path.extname(f).toLowerCase());

/** The parts of one file: a line naming each frame, then the frame.
 * Null when the file cannot be read as a film or a picture. */
export async function partsOf(label: string, file: string,
  frames = FILM_FRAMES): Promise<Part[] | null> {
  const cuts = await cutFrames(new Uint8Array(await readFile(file)),
    frames, BINS);
  if (!cuts) return null;
  return cuts.flatMap((k, i) => [{ type: "text" as const,
    text: `${label}: frame ${i + 1} of ${cuts.length}`
      + (k.role === "still" ? "" : ` at ${(k.atMs / 1000).toFixed(1)} s`) },
  { type: "image" as const, mime_type: "image/jpeg",
    data: Buffer.from(k.bytes).toString("base64") }]);
}

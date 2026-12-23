// 4ox-allowed: a still picture only; a film gives null, never frames.
// A still picture as the part a model can read (LEDGER 4na, 4nb). A
// film is read through its motion note (notes.ts), never as frames.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cutFrames, dropFiles } from "@payroll/marketing-viewer-frames";
import type { Part } from "./claude";

const STILLS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const FILMS = new Set([".mp4", ".mov", ".webm"]);
const BINS = { ffmpeg: "ffmpeg", ffprobe: "ffprobe" };

export const isFilmFile = (f: string) =>
  FILMS.has(path.extname(f).toLowerCase());
export const isStillFile = (f: string) =>
  STILLS.has(path.extname(f).toLowerCase());

/** The parts of one still picture: a line naming it, then the picture.
 * Null when the file is not a picture, and always for a film: a film is
 * never cut into frames for a model (LEDGER 4ox; see filmNoteParts). */
export async function partsOf(label: string, file: string):
Promise<Part[] | null> {
  if (!isStillFile(file)) return null;
  const cuts = await cutFrames(new Uint8Array(await readFile(file)), 1,
    BINS);
  if (!cuts) return null;
  dropFiles(cuts); // the bytes are held; the copies on disk are not needed
  return cuts.flatMap((k, i) => [{ type: "text" as const,
    text: `${label}: frame ${i + 1} of ${cuts.length}` },
  { type: "image" as const, mime_type: "image/jpeg",
    data: Buffer.from(k.bytes).toString("base64") }]);
}

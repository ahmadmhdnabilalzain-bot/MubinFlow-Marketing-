// The plan of one Seedance film: what the input means, the limits of
// the model, the pixel count of the shape, and the price row. Figures
// from the create-task and pricing pages, read on 2026-12-11 (see
// `byteplus-film.ts`).
import type { z } from "zod";
import type { SeedanceInput } from "./byteplus-film";

export type FilmIn = z.output<typeof SeedanceInput>;
export type FilmModel = FilmIn["model"];

type Limit = { min: number; max: number; res: string[]; refs: number };
const LIMITS: Record<FilmModel, Limit> = {
  "dreamina-seedance-2-5-260628": { min: 4, max: 30, refs: 30,
    res: ["480p", "720p", "1080p", "4k"] },
  "dreamina-seedance-2-5-flash-261115": { min: 4, max: 30, refs: 10,
    res: ["480p", "720p"] },
  "dreamina-seedance-2-0-260128": { min: 4, max: 15, refs: 9,
    res: ["480p", "720p", "1080p", "4k"] },
  "dreamina-seedance-2-0-fast-260128": { min: 4, max: 15, refs: 9,
    res: ["480p", "720p"] },
  "dreamina-seedance-2-0-mini-260615": { min: 4, max: 15, refs: 9,
    res: ["480p", "720p"] },
};

// Width x height per resolution and ratio; the 2.0 series is a little
// larger at 480p 16:9 and 9:16, which is the shape kept (dearer).
const SHAPES: Record<string, Record<string, [number, number]>> = {
  "480p": { "16:9": [864, 496], "4:3": [752, 560], "1:1": [640, 640],
    "3:4": [560, 752], "9:16": [496, 864], "21:9": [992, 432] },
  "720p": { "16:9": [1280, 720], "4:3": [1112, 834], "1:1": [960, 960],
    "3:4": [834, 1112], "9:16": [720, 1280], "21:9": [1470, 630] },
  "1080p": { "16:9": [1920, 1080], "4:3": [1664, 1248],
    "1:1": [1440, 1440], "3:4": [1248, 1664], "9:16": [1080, 1920],
    "21:9": [2206, 946] },
  "4k": { "16:9": [3840, 2160], "4:3": [3326, 2494], "1:1": [2880, 2880],
    "3:4": [2494, 3326], "9:16": [2160, 3840], "21:9": [4398, 1886] },
};

const band = (res: string) => res === "1080p" || res === "4k" ? res
  : "480-720";

/** What the call sends and costs, or the reason it cannot be made. */
export function filmPlan(i: FilmIn):
{ ratio: string; tokens: number; row: string } | string {
  const l = LIMITS[i.model];
  if (!l.res.includes(i.resolution)) return `${i.model} makes `
    + `${l.res.join(", ")} only`;
  if (i.seconds < l.min || i.seconds > l.max) return `${i.model} makes `
    + `${l.min} to ${l.max} whole seconds`;
  const used = [i.firstFrame, i.lastFrame].filter(Boolean).length;
  if (i.lastFrame && !i.firstFrame) return "a last frame needs a first "
    + "frame";
  if (used > 0 && i.references.length > 0) return "first and last frames "
    + "and reference pictures are not mixed in one film here";
  if (i.references.length > l.refs) return `${i.model} takes ${l.refs} `
    + "reference pictures at most";
  const framed = used > 0 && i.model.includes("2-5");
  if (framed && i.ratio !== "adaptive") return "with a first frame, "
    + "Seedance 2.5 takes the ratio adaptive only";
  if (!framed && i.ratio === "adaptive" && used === 0) return "the ratio "
    + "adaptive needs a first frame (the page says the model picks the "
    + "shape from the prompt, which cannot be priced)";
  return { ratio: i.ratio, row: `${i.model}:${band(i.resolution)}`,
    tokens: Math.ceil(i.seconds * 24 * area(i) / 1024) };
}

/** Pixels of one frame; adaptive takes the largest shape (dearest). */
function area(i: FilmIn): number {
  const s = SHAPES[i.resolution]!;
  const shapes = i.ratio === "adaptive" ? Object.values(s)
    : [s[i.ratio]!];
  return Math.max(...shapes.map(([w, h]) => w * h));
}

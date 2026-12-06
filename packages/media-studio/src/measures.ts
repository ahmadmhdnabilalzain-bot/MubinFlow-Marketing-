// What a render measured, taken from the file it wrote.
import fs from "node:fs";
import type { MarketingRenderMeasures } from "@payroll/contract";
import { ebu, probeFile, ratio, streamOf } from "./ff";
import { scanFile } from "./scan";

const CONTROL = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f"
  + "\\u007f-\\u009f\\u202a-\\u202e\\u2066-\\u2069]", "g");

/** Text from outside, cut and cleaned to fit a `Data` field. */
export const clean = (s: string, n = 300) =>
  s.replace(CONTROL, " ").trim().slice(0, n) || "no words";

/** The measures of a film: size, rate, length, loudness where there
 * is sound, and the frames that stand alone. */
export async function measureFilm(file: string, blocked: string[],
  jumps?: number[]): Promise<MarketingRenderMeasures> {
  const p = await probeFile(file);
  const v = streamOf(p, "video");
  const fps = ratio(v?.avg_frame_rate);
  const scan = await scanFile(file, fps > 0 ? fps : 30);
  const loud = streamOf(p, "audio") ? await ebu(file) : null;
  const len = Number(p.format.duration);
  return { framesWritten: scan.luma.length,
    jumpsAtMs: jumps ?? scan.jumpsAtMs,
    sizeBytes: fs.statSync(file).size,
    ...(fps > 0 ? { frameRate: fps } : {}),
    ...(Number.isFinite(len) ? { lengthMs: Math.round(len * 1000) } : {}),
    ...(loud ? { loudnessLufs: Math.max(-70, Math.min(0,
      loud.integrated)) } : {}),
    blockedData: blocked.slice(0, 20).map((b) => clean(b)) };
}

/** The measures of stills: how many were written, what was refused. */
export function measureStills(n: number, blocked: string[]):
MarketingRenderMeasures {
  return { framesWritten: n, jumpsAtMs: [],
    blockedData: blocked.slice(0, 20).map((b) => clean(b)) };
}

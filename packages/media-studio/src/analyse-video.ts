// The picture parts of an analysis, from a scan of the frames and a
// few sampled frames kept through Files.
import { MARKETING_RENDER_LIMITS, type MarketingAnalysis }
  from "@payroll/contract";
import type { MarketingFiles } from "@payroll/marketing/marketing";
import { frameAt, ratio, streamOf, type Probed } from "./ff";
import { scanFile } from "./scan";
import { sampleTimes } from "./store";
import type { StudioMediaOptions } from "./types";

type Parts = MarketingAnalysis["parts"];
type Role = "first" | "last" | "sample";
const MIN_SHOT_FRAMES = 6;

async function sampled(files: MarketingFiles, client: string,
  file: string, seconds: number, fps: number, n: number):
Promise<Parts["frames"]> {
  const times = sampleTimes(seconds, n, fps);
  const frames: { ref: string; atMs: number; role: Role }[] = [];
  for (const [i, t] of times.entries()) {
    const png = await frameAt(file, t);
    const r = await files.put(client, { purpose: "evidence",
      extension: "png", bytes: new Uint8Array(png) });
    if (!r.ok) return { status: "missing", why: "a frame was not kept" };
    const role: Role = i === 0 ? "first" : i === times.length - 1
      ? "last" : "sample";
    frames.push({ ref: r.ref, atMs: Math.round(t * 1000), role });
  }
  return { status: "present", frames };
}

/** The picture parts, present or missing. */
export async function videoParts(o: StudioMediaOptions, client: string,
  file: string, p: Probed): Promise<Pick<Parts, "frames" | "shotBoundaries"
  | "cutDifferences" | "luminance">> {
  const fps = ratio(streamOf(p, "video")?.avg_frame_rate) || 30;
  const seconds = Number(p.format.duration ?? 0);
  const scan = await scanFile(file, fps, MIN_SHOT_FRAMES);
  const gone = (w: string) => ({ status: "missing" as const, why: w });
  const n = Math.min(o.sampleFrames ?? 8, MARKETING_RENDER_LIMITS.maxStills);
  return {
    frames: await sampled(o.files, client, file, seconds, fps, n),
    shotBoundaries: { status: "present", detector: "thumbnail step, 6 x the"
      + " median, at least 0.15", cuts: scan.cutsAtMs },
    cutDifferences: scan.steps.length === 0
      ? gone("the file has one frame") : { status: "present",
        scores: scan.cutsAtMs, shortShots: scan.shortShots,
        minFrames: MIN_SHOT_FRAMES },
    luminance: scan.luma.length === 0 || scan.luma.length > 200000
      ? gone("no frames, or more than the record holds")
      : { status: "present", perFrame: scan.luma, flashes: scan.flashes,
        flashesPerSecondMax: scan.flashesPerSecondMax },
  };
}

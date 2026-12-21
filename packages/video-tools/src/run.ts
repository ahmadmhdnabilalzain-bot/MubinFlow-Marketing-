// Run the Python job as a separate process and check what it says.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { runJob } from "./job-result";
import {
  BeatGrid, LoudnessReport, Platform, ShotList,
} from "./schema";

const JOB = fileURLToPath(new URL("../py/video_job.py", import.meta.url));

export type RunOptions = {
  /** Python with py/requirements.txt installed. */
  python?: string;
  timeoutMs?: number;
};

export class VideoToolsError extends Error {}

export function pythonPath(given?: string): string {
  const env = process.env["VIDEO_TOOLS_PYTHON"];
  return given ?? (env && existsSync(env) ? env : "python3");
}

async function job<T extends z.ZodType>(schema: T, args: string[],
  opts: RunOptions): Promise<z.infer<T>> {
  const said = await runJob(pythonPath(opts.python), JOB, args,
    opts.timeoutMs ?? 10 * 60_000);
  return schema.parse(said);
}

export type ShotOptions = RunOptions & {
  /** Content change that counts as a cut (default 27). */
  threshold?: number;
  /** Shortest shot in seconds (default 0.5). */
  minLength?: number;
  /** Folder for thumbnail candidates; none are written without it. */
  thumbnailDir?: string;
};

export function shotList(video: string, o: ShotOptions = {}) {
  const a = ["shots", video];
  if (o.threshold !== undefined) a.push("--threshold", String(o.threshold));
  if (o.minLength !== undefined) a.push("--min-len", String(o.minLength));
  if (o.thumbnailDir) a.push("--out", o.thumbnailDir);
  return job(ShotList, a, o);
}

export function beatGrid(audio: string, o: RunOptions = {}) {
  return job(BeatGrid, ["beats", audio], o);
}

export function loudnessReport(media: string,
  platforms: Platform[] = ["youtube"], o: RunOptions = {}) {
  const a = ["loudness", media];
  for (const p of platforms) a.push("--platform", Platform.parse(p));
  return job(LoudnessReport, a, o);
}

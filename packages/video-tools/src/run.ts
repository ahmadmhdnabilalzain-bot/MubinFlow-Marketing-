// Run the Python job as a separate process and check what it says.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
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

function exec(python: string, args: string[], timeoutMs: number):
  Promise<{ code: number; out: string; err: string }> {
  return new Promise((resolve, reject) => {
    const p = spawn(python, [JOB, ...args], { timeout: timeoutMs });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => resolve({ code: code ?? 1, out, err }));
  });
}

async function job<T extends z.ZodType>(schema: T, args: string[],
  opts: RunOptions): Promise<z.infer<T>> {
  const r = await exec(pythonPath(opts.python), args,
    opts.timeoutMs ?? 10 * 60_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new VideoToolsError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new VideoToolsError(`the job failed: ${r.err.slice(-400)}`);
  }
  return schema.parse(JSON.parse(line));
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

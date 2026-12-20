// Lip-sync measured, not assumed: the mouth opening in each frame
// (face landmarks) against the energy of the sound shown with it. The
// Python job measures (py/sync_check.py); this file checks its answer
// and judges it against named thresholds, with the same three verdicts
// as `motionChecks`. The thresholds are our working limits, not a
// standard, and were not tuned on footage of real speakers.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { Verdict } from "./motion-checks";
import { pythonPath, VideoToolsError, type RunOptions } from "./run";

const JOB = fileURLToPath(new URL("../py/sync_check.py", import.meta.url));

/** Sound this far from the mouth, early or late, fails (about three
 * frames at 25 fps). */
export const SYNC_OFFSET_MAX_MS = 120;
/** Correlation at the best offset must reach this to count as
 * following the sound. */
export const SYNC_CORR_MIN = 0.4;
/** Share of frames with a face found, under which the clip is held. */
export const SYNC_FACE_MIN_SHARE = 0.5;
/** Spread of the mouth opening (5th to 95th percentile, as a share of
 * eye-corner distance), under which the mouth is taken as still. */
export const SYNC_MOUTH_SPREAD_MIN = 0.03;
/** Sound peaking under this is taken as silent. */
export const SYNC_PEAK_MIN_DB = -50;
/** Shorter clips cannot be judged. */
export const SYNC_MIN_SECONDS = 1.5;

const Point = z.object({
  offsetMs: z.number(),
  correlation: z.number().nullable(),
});

export const SyncMeasure = z.object({
  version: z.literal(1),
  fps: z.number().positive(),
  frames: z.number().int().nonnegative(),
  faceFrames: z.number().int().nonnegative(),
  faceShare: z.number().min(0).max(1),
  audio: z.object({ present: z.boolean(), peakDb: z.number() }),
  mouthSpread: z.number(),
  correlationAtZero: z.number().nullable(),
  /** Positive: the sound comes later than the mouth. */
  bestOffsetMs: z.number().nullable(),
  bestCorrelation: z.number().nullable(),
  curve: z.array(Point),
});
export type SyncMeasure = z.infer<typeof SyncMeasure>;

export type SyncReport = SyncMeasure & {
  file: string;
  verdict: Verdict;
  /** Why it is held, failed or passed, in words. */
  reason: string;
};

export type SyncOptions = RunOptions & {
  /** face_landmarker.task; else VIDEO_TOOLS_FACE_MODEL. */
  model?: string;
};

type Judged = { verdict: Verdict; reason: string };

const held = (reason: string): Judged =>
  ({ verdict: "held for machine check", reason });

function holdReason(m: SyncMeasure): string | null {
  const secs = m.frames / m.fps;
  if (secs < SYNC_MIN_SECONDS) return `only ${secs.toFixed(1)} s of film`;
  if (m.faceShare < SYNC_FACE_MIN_SHARE) {
    return `a face was found in ${Math.round(m.faceShare * 100)}% of ` +
      `frames, under ${SYNC_FACE_MIN_SHARE * 100}%`;
  }
  if (!m.audio.present) return "the file has no sound";
  if (m.audio.peakDb < SYNC_PEAK_MIN_DB) return "the sound is silent";
  if (m.mouthSpread < SYNC_MOUTH_SPREAD_MIN) return "the mouth never moves";
  if (m.bestOffsetMs === null || m.bestCorrelation === null) {
    return "no offset could be measured";
  }
  return null;
}

/** The verdict for one measurement. Pure: no files, no Python. */
export function judgeSync(m: SyncMeasure): Judged {
  const why = holdReason(m);
  if (why) return held(why);
  const off = m.bestOffsetMs as number;
  const r = m.bestCorrelation as number;
  const sum = `best offset ${off.toFixed(0)} ms, correlation ` +
    r.toFixed(2);
  if (r < SYNC_CORR_MIN) {
    return { verdict: "fail", reason: `mouth does not follow: ${sum}` };
  }
  if (Math.abs(off) > SYNC_OFFSET_MAX_MS) {
    const dir = off > 0 ? "later" : "earlier";
    return { verdict: "fail", reason: `sound ${dir} than the mouth: ${sum}` };
  }
  return { verdict: "pass", reason: `within the working limits: ${sum}` };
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

/** Measure a film's mouth against its sound and judge it. */
export async function syncCheck(file: string, o: SyncOptions = {}):
  Promise<SyncReport> {
  const args = [file];
  if (o.model) args.push("--model", o.model);
  const r = await exec(pythonPath(o.python), args, o.timeoutMs ?? 600_000);
  const line = r.out.trim().split("\n").pop() ?? "";
  if (r.code === 2) throw new VideoToolsError(JSON.parse(line).error);
  if (r.code !== 0) {
    throw new VideoToolsError(`the job failed: ${r.err.slice(-400)}`);
  }
  const m = SyncMeasure.parse(JSON.parse(line));
  return { ...m, file, ...judgeSync(m) };
}

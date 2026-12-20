// Face hold: does the face stay the same person from shot to shot?
// The Python job (py/face_hold.py) embeds the face in a reference and
// in frames sampled from each shot; this file checks what it says,
// names the thresholds and gives a verdict per shot and overall, with
// the same three verdicts as `motionChecks`.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { Verdict } from "./motion-checks";
import { pythonPath, VideoToolsError, type RunOptions } from "./run";

const JOB = fileURLToPath(new URL("../py/face_hold.py", import.meta.url));

/**
 * Distance is one minus the cosine of two SFace embeddings. Above this
 * is a different person. It is the cosine 0.363 that the OpenCV model
 * zoo gives for "same identity" with this model, turned into a
 * distance (1 - 0.363).
 */
export const FACE_DISTANCE_MAX = 0.637;
/** Frames with a face a shot needs before it can be judged. */
export const FACE_FRAMES_MIN = 3;
/** Frames sampled from each shot by default. */
export const FACE_SAMPLES = 7;

const Frame = z.object({
  time: z.number(),
  found: z.boolean(),
  distance: z.number().nullable(),
});

const RawShot = z.object({
  file: z.string(),
  index: z.number().int(),
  start: z.number(),
  end: z.number(),
  frames: z.array(Frame),
});

const Raw = z.object({
  version: z.number(),
  engine: z.literal("opencv-sface"),
  reference: z.object({ file: z.string(), faces: z.number().int() }),
  shots: z.array(RawShot),
});

export type ShotHold = {
  index: number;
  file: string;
  start: number;
  end: number;
  sampled: number;
  withFace: number;
  /** Median distance to the reference over frames with a face. */
  median: number | null;
  /** Largest distance to the reference over frames with a face. */
  worst: number | null;
  verdict: Verdict;
  reason?: string;
};

export type FaceHoldReport = {
  reference: string;
  threshold: number;
  verdict: Verdict;
  shots: ShotHold[];
  reason?: string;
};

export type FaceHoldOptions = RunOptions & {
  /** Frames sampled from each shot (default 7). */
  samples?: number;
  /** Cut each video into shots first; otherwise a video is one shot. */
  split?: boolean;
  /** Folder with the face models; see `fetchFaceModels`. */
  models?: string;
};

function run(args: string[], o: RunOptions): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const p = spawn(pythonPath(o.python), [JOB, ...args],
      { timeout: o.timeoutMs ?? 10 * 60_000 });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      const line = out.trim().split("\n").pop() ?? "";
      if (code === 2) return reject(new VideoToolsError(
        JSON.parse(line).error));
      if (code !== 0) return reject(new VideoToolsError(
        `the job failed: ${err.slice(-400)}`));
      resolve(JSON.parse(line));
    });
  });
}

/** Download the two models into `models`, checking each checksum. */
export async function fetchFaceModels(o: FaceHoldOptions = {}) {
  const a = ["fetch-models"];
  if (o.models) a.push("--models", o.models);
  return run(a, o);
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

const r4 = (x: number) => Math.round(x * 1e4) / 1e4;

function judge(s: z.infer<typeof RawShot>, refFaces: number): ShotHold {
  const ds = s.frames.flatMap((f) => (f.distance === null ? [] :
    [f.distance]));
  const base = { index: s.index, file: s.file, start: s.start, end: s.end,
    sampled: s.frames.length, withFace: ds.length };
  const held = (reason: string): ShotHold => ({ ...base, median: null,
    worst: null, verdict: "held for machine check", reason });
  if (refFaces !== 1) return held(refFaces === 0 ?
    "no face found in the reference" :
    `the reference shows ${refFaces} faces; use a crop of one`);
  if (ds.length < FACE_FRAMES_MIN) return held(
    `a face in ${ds.length} of ${s.frames.length} sampled frames; ` +
    `${FACE_FRAMES_MIN} are needed`);
  const med = r4(median(ds));
  return { ...base, median: med, worst: r4(Math.max(...ds)),
    verdict: med > FACE_DISTANCE_MAX ? "fail" : "pass",
    ...(med > FACE_DISTANCE_MAX ? { reason:
      `median distance ${med} is over ${FACE_DISTANCE_MAX}` } : {}) };
}

/** Check each shot's face against the reference image. */
export async function faceHold(reference: string, videos: string[],
  o: FaceHoldOptions = {}): Promise<FaceHoldReport> {
  const a = ["measure", reference, ...videos, "--samples",
    String(o.samples ?? FACE_SAMPLES)];
  if (o.split) a.push("--split");
  if (o.models) a.push("--models", o.models);
  const raw = Raw.parse(await run(a, o));
  const shots = raw.shots.map((s) => judge(s, raw.reference.faces));
  const fail = shots.some((s) => s.verdict === "fail");
  const held = shots.find((s) => s.verdict !== "pass" && !fail);
  return { reference, threshold: FACE_DISTANCE_MAX, shots,
    verdict: fail ? "fail" : held || !shots.length ?
      "held for machine check" : "pass",
    ...(!shots.length ? { reason: "no shots were found" } :
      held?.reason && !fail ? { reason: held.reason } : {}) };
}

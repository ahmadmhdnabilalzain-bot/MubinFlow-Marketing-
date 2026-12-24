// Face hold: does the face stay the same person from shot to shot?
// The Python job (py/face_hold.py) embeds the face in a reference and
// in frames sampled from each shot; this file checks what it says,
// names the thresholds and gives a verdict per shot and overall, with
// the same three verdicts as `motionChecks`.
import { fileURLToPath } from "node:url";
import { z } from "zod";
import type { Verdict } from "./motion-checks";
import { runJob } from "./job-result";
import { pythonPath, type RunOptions } from "./run";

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
  return runJob(pythonPath(o.python), JOB, args,
    o.timeoutMs ?? 10 * 60_000);
}

/** Download the two models into `models`, checking each checksum. */
export async function fetchFaceModels(o: FaceHoldOptions = {}) {
  const a = ["fetch-models"];
  if (o.models) a.push("--models", o.models);
  return run(a, o);
}

/** How many faces one picture shows (the speaker's must show one). */
export async function countFaces(image: string,
  o: FaceHoldOptions = {}): Promise<number> {
  const a = ["count", image];
  if (o.models) a.push("--models", o.models);
  return z.object({ faces: z.number().int() }).parse(await run(a, o))
    .faces;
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

const Cast = z.object({
  version: z.number(),
  referenceFaces: z.array(z.number().int()),
  frames: z.array(z.object({ time: z.number(), pairs: z.array(z.object({
    sheet: z.number().int(), distance: z.number() })) })),
});

export type CastHold = {
  threshold: number;
  verdict: Verdict;
  /** Per sheet: frames it was matched in and their median distance. */
  sheets: { frames: number; median: number | null }[];
  reason?: string;
};

/** A shot with several people against their cast sheets. Every face found
 * is paired with a sheet, closest first. A person never seen is not judged
 * (hidden or turned away); one seen too little is held, not passed. */
export function judgeCast(raw: z.infer<typeof Cast>,
  names: string[]): CastHold {
  const sheets = names.map((_n, i) => {
    const ds = raw.frames.flatMap((f) => f.pairs.filter((p) => p.sheet === i)
      .map((p) => p.distance));
    return { frames: ds.length, median: ds.length ? r4(median(ds)) : null };
  });
  const out = (verdict: Verdict, reason?: string): CastHold => ({
    threshold: FACE_DISTANCE_MAX, verdict, sheets,
    ...(reason ? { reason } : {}) });
  const bad = raw.referenceFaces.findIndex((n) => n !== 1);
  if (bad >= 0) return out("held for machine check",
    `the sheet ${names[bad]} shows ${raw.referenceFaces[bad]} faces`);
  const over = sheets.findIndex((s) => s.median !== null &&
    s.median > FACE_DISTANCE_MAX);
  if (over >= 0) return out("fail", `a face in the shot does not match ` +
    `${names[over]} (median distance ${sheets[over]!.median})`);
  const thin = sheets.findIndex((s) => s.frames > 0 &&
    s.frames < FACE_FRAMES_MIN);
  if (thin >= 0) return out("held for machine check", `${names[thin]} is ` +
    `seen in ${sheets[thin]!.frames} of ${raw.frames.length} frames, too ` +
    "few to judge");
  return out("pass");
}

export async function faceHoldCast(references: string[], video: string,
  o: FaceHoldOptions = {}): Promise<CastHold> {
  const a = ["cast", video, ...references, "--samples",
    String(o.samples ?? FACE_SAMPLES)];
  if (o.models) a.push("--models", o.models);
  return judgeCast(Cast.parse(await run(a, o)), references.map((r) =>
    r.split("/").pop()!));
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

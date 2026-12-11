// Two-pass stabilisation with the vid.stab filters in ffmpeg: pass
// one (vidstabdetect) writes the motion of every frame to a file;
// pass two (vidstabtransform) smooths that path and moves the frames.
// The clip's shake is measured before and after from the pixels, and
// the step is proved only when the shake fell by enough. Refused, by
// name, where the ffmpeg build lacks the filters.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  ENCODE, ff, hasFilter, rawFrames, type Refusal,
} from "./grade-frames";
import { pathOf, shakeOf } from "./stabilise-measure";

export type StabiliseRequest = {
  input: string; out: string;
  /** Frames either side the camera path is smoothed over. Default 15. */
  smoothing?: number;
  /** Percent the picture is enlarged to hide the moved edges. Default 4. */
  zoom?: number;
};

export type StabiliseProof = {
  /** Shake after over before (below 1 is steadier). */
  shakeRatio: number; bounds: { shakeRatio: number };
  proved: boolean; problems: string[];
};

export type StabiliseAnswer = { ok: true; file: string;
  /** RMS shake as a percent of frame width, before and after. */
  before: number; after: number; frames: number;
  proof: StabiliseProof } | Refusal;

/** The product's bound: the shake must fall to half or less. */
export const STABILISE_BOUNDS = { shakeRatio: 0.5 };
const WIDTH = 160;
const FRAMES = 120;
const REACH = 8;

async function shake(file: string): Promise<{ v: number; n: number }
  | null> {
  const g = await rawFrames(file, "gray", WIDTH, FRAMES);
  if (!g) return null;
  return { v: shakeOf(pathOf(g.frames, g.w, g.h, REACH), g.w),
    n: g.frames.length };
}

export function proveStabilise(before: number, after: number):
  StabiliseProof {
  const shakeRatio = before > 0 ? after / before : 1;
  const problems: string[] = [];
  if (before === 0) problems.push("the clip was not shaking, so there "
    + "is nothing to prove");
  else if (shakeRatio > STABILISE_BOUNDS.shakeRatio) problems.push(
    `the shake fell to ${(shakeRatio * 100).toFixed(0)} percent of `
    + `what it was; it must reach ${STABILISE_BOUNDS.shakeRatio * 100} `
    + "or less");
  return { shakeRatio, bounds: { ...STABILISE_BOUNDS },
    proved: problems.length === 0, problems };
}

/** Stabilises `input` into `out`. */
export async function stabiliseClip(r: StabiliseRequest):
  Promise<StabiliseAnswer> {
  const smoothing = r.smoothing ?? 15;
  const zoom = r.zoom ?? 4;
  if (!(smoothing >= 1 && smoothing <= 100) || !(zoom >= 0
    && zoom <= 30)) {
    return { ok: false, why: "the smoothing is 1 to 100 frames and "
      + "the zoom 0 to 30 percent" };
  }
  for (const f of ["vidstabdetect", "vidstabtransform"]) {
    if (!(await hasFilter(f))) return { ok: false, why: `this ffmpeg `
      + `has no ${f} filter, so the clip cannot be stabilised here` };
  }
  const before = await shake(r.input);
  if (!before) return { ok: false, why: `${r.input} is not a clip `
    + "this machine can read" };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stab-"));
  const trf = path.join(dir, "motion.trf");
  try {
    const e1 = await ff(["-i", r.input, "-vf",
      `vidstabdetect=shakiness=8:accuracy=15:result=${trf}`,
      "-f", "null", "-"]);
    if (e1) return { ok: false, why: `pass one failed: ${e1}` };
    const e2 = await ff(["-i", r.input, "-vf", "vidstabtransform="
      + `input=${trf}:smoothing=${smoothing}:zoom=${zoom}:optzoom=0`
      + ":interpol=bicubic", ...ENCODE, r.out]);
    if (e2) return { ok: false, why: `pass two failed: ${e2}` };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const after = await shake(r.out);
  if (!after) return { ok: false, why: "the clip cannot be read" };
  return { ok: true, file: r.out, before: before.v, after: after.v,
    frames: before.n, proof: proveStabilise(before.v, after.v) };
}

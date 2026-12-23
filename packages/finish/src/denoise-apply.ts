// Temporal denoise: ffmpeg's hqdn3d (high quality 3D denoiser, spatial
// and temporal strengths for luma and chroma). The clip is measured
// for grain and edge strength before and after, and the step is
// proved only when the grain fell by enough and the edges held.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import { ENCODE, ff, rawFrames, type Refusal } from "./grade-frames";
import { noiseSigma, sharpness } from "./grade-measure";

export type DenoiseRequest = {
  input: string; out: string;
  /** hqdn3d luma spatial, chroma spatial, luma temporal, chroma
   * temporal. Defaults 6, 4, 12, 10 (stronger in time than space,
   * so edges hold). */
  strength?: [number, number, number, number];
};

export type DenoiseFigures = { noise: number; sharpness: number;
  frames: number };

export type DenoiseProof = {
  /** Grain after over before (below 1 is less grain). */
  noiseRatio: number; edgeKept: number;
  bounds: { noiseRatio: number; edgeKept: number };
  proved: boolean; problems: string[];
};

export type DenoiseAnswer = { ok: true; file: string;
  before: DenoiseFigures; after: DenoiseFigures; proof: DenoiseProof }
  | Refusal;

/** The product's bounds: at least a quarter of the grain gone and at
 * least 85 percent of the edge strength kept. */
export const DENOISE_BOUNDS = { noiseRatio: 0.75, edgeKept: 0.85 };
const WIDTH = 480;
const FRAMES = 24;

async function figures(file: string): Promise<DenoiseFigures | null> {
  const g = await rawFrames(file, "gray", WIDTH, FRAMES);
  if (!g) return null;
  return { noise: noiseSigma(g.frames, g.w, g.h),
    sharpness: sharpness(g.frames, g.w, g.h), frames: g.frames.length };
}

export function proveDenoise(b: DenoiseFigures, a: DenoiseFigures):
  DenoiseProof {
  const noiseRatio = b.noise > 0 ? a.noise / b.noise : 1;
  const edgeKept = b.sharpness > 0 ? a.sharpness / b.sharpness : 1;
  const problems: string[] = [];
  if (noiseRatio > DENOISE_BOUNDS.noiseRatio) problems.push("the grain "
    + `fell to ${(noiseRatio * 100).toFixed(0)} percent of what it was; `
    + `it must reach ${DENOISE_BOUNDS.noiseRatio * 100} or less`);
  if (edgeKept < DENOISE_BOUNDS.edgeKept) problems.push("the edges kept "
    + `${(edgeKept * 100).toFixed(0)} percent of their strength, under `
    + `${DENOISE_BOUNDS.edgeKept * 100}`);
  return { noiseRatio, edgeKept, bounds: { ...DENOISE_BOUNDS },
    proved: problems.length === 0, problems };
}

/** Denoises `input` into `out`. */
export async function denoiseClip(r: DenoiseRequest):
  Promise<DenoiseAnswer> {
  const s = r.strength ?? [6, 4, 12, 10];
  if (s.length !== 4 || s.some((v) => !(v >= 0 && v <= 30))) {
    return { ok: false, why: "the strength is four numbers from 0 "
      + "to 30" };
  }
  const before = await figures(r.input);
  if (!before) return { ok: false, why: `${r.input} is not a clip `
    + "this machine can read" };
  const err = await ff(["-i", r.input, "-vf",
    chain(`hqdn3d=${s.join(":")}`, END_709),
    ...ENCODE, r.out]);
  if (err) return { ok: false, why: `ffmpeg could not denoise: ${err}` };
  const after = await figures(r.out);
  if (!after) return { ok: false, why: "the clip cannot be read" };
  return { ok: true, file: r.out, before, after,
    proof: proveDenoise(before, after) };
}

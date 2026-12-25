// The colour grade: a look file (3D LUT) applied to a clip with
// ffmpeg's lut3d filter, tetrahedral interpolation, optionally at a
// strength below full. The answer carries the clip measured before
// and after, and says whether the grade is proved: it changed the
// colour by a measurable amount and kept the edges.
import { chain, END_709 } from "../../../tools/lib/rec709.mjs";
import { ENCODE, ff, rawFrames, type Refusal } from "./grade-frames";
import { readLook, type Look } from "./grade-look";
import { colourMeans, sharpness } from "./grade-measure";

export type GradeRequest = {
  input: string; look: string; out: string;
  /** 0..1; the share of the look mixed in. Default 1. */
  strength?: number;
};

export type GradeFigures = { luma: number; saturation: number;
  rgb: [number, number, number]; sharpness: number; frames: number };

export type GradeProof = {
  /** Change in mean luma (0..255) and saturation (0..1). */
  lumaChange: number; saturationChange: number;
  /** Mean change over the three channels (0..255). */
  colourShift: number;
  /** Edge strength after over before. */
  edgeKept: number;
  /** The least change that counts as a grade, and the least edge
   * strength kept: the product's own bounds. */
  bounds: { shift: number; edgeKept: number };
  proved: boolean; problems: string[];
};

export type GradeAnswer = { ok: true; file: string; look: Look;
  strength: number; before: GradeFigures; after: GradeFigures;
  proof: GradeProof } | Refusal;

export const GRADE_BOUNDS = { shift: 1, edgeKept: 0.8 };
const WIDTH = 480;
const FRAMES = 24;

/** A path made safe inside an ffmpeg filter graph. */
const quote = (p: string) =>
  p.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/:/g, "\\:");

async function figures(file: string): Promise<GradeFigures | null> {
  const rgb = await rawFrames(file, "rgb24", WIDTH, FRAMES);
  const gray = await rawFrames(file, "gray", WIDTH, FRAMES);
  if (!rgb || !gray) return null;
  const c = colourMeans(rgb.frames);
  return { ...c, sharpness: sharpness(gray.frames, gray.w, gray.h),
    frames: rgb.frames.length };
}

export function proveGrade(b: GradeFigures, a: GradeFigures): GradeProof {
  const shift = a.rgb.reduce((s, v, i) => s + Math.abs(v - b.rgb[i]!),
    0) / 3;
  const edgeKept = b.sharpness > 0 ? a.sharpness / b.sharpness : 1;
  const problems: string[] = [];
  if (shift < GRADE_BOUNDS.shift) problems.push("the grade changed "
    + `the colour by ${shift.toFixed(2)} levels, under the `
    + `${GRADE_BOUNDS.shift} that counts as a change`);
  if (edgeKept < GRADE_BOUNDS.edgeKept) problems.push("the grade kept "
    + `${(edgeKept * 100).toFixed(0)} percent of the edge strength, `
    + `under ${GRADE_BOUNDS.edgeKept * 100}`);
  return { lumaChange: a.luma - b.luma,
    saturationChange: a.saturation - b.saturation, colourShift: shift,
    edgeKept, bounds: { ...GRADE_BOUNDS },
    proved: problems.length === 0, problems };
}

/** Grades `input` with the look into `out`. */
export async function gradeClip(r: GradeRequest): Promise<GradeAnswer> {
  const strength = r.strength ?? 1;
  if (!(strength > 0 && strength <= 1)) {
    return { ok: false, why: "the strength must be above 0 and at "
      + "most 1" };
  }
  const read = readLook(r.look);
  if (!read.ok) return read;
  const before = await figures(r.input);
  if (!before) return { ok: false, why: `${r.input} is not a clip `
    + "this machine can read" };
  const lut = `lut3d=file='${quote(r.look)}':interp=tetrahedral`;
  // blend's opacity is the share of its first input: the graded one.
  // Mixed in 16 bits: in 8, ffmpeg 8 rounds the mix low.
  const graph = strength === 1 ? lut
    : `format=gbrp16le,split[a][b];[b]${lut}[c];`
    + `[c][a]blend=all_mode=normal:all_opacity=${strength}`;
  const err = await ff(["-i", r.input, "-vf", chain(graph, END_709),
    ...ENCODE, r.out]);
  if (err) return { ok: false, why: `ffmpeg could not grade: ${err}` };
  const after = await figures(r.out);
  if (!after) return { ok: false, why: "the graded clip cannot be read" };
  return { ok: true, file: r.out, look: read.look, strength, before,
    after, proof: proveGrade(before, after) };
}

// The mix, set to the profile's loudness at export: one measured gain
// brings it to the target, the ENCODED file's true peak is measured
// and, while it is over the limit, the peak ceiling is lowered and the film
// encoded again (a bounded number of passes). The picture is copied,
// not touched. The measured values come back so that the act can
// keep them. A film with no sound is left alone.
import fs from "node:fs";
import { ffmpeg } from "./ff";
import { loudnessOf } from "./probe";

export type LoudnessTarget = { targetLufs: number; maxTruePeakDb: number };

/** What the passes measured and did. */
export type Normalised = {
  beforeLufs: number; beforeTruePeakDb: number;
  afterLufs: number; afterTruePeakDb: number;
  targetLufs: number; maxTruePeakDb: number;
  /** The margin under the limit kept for the audio encoder's own
   * overshoot, in dB. */
  headroomDb: number;
  /** Each encode: the gain and limiter ceiling applied, and what it measured. */
  passes: { pass: number; gainDb: number; ceilingDb: number; truePeakDb: number;
    lufs: number }[];
};

const HEADROOM = 0;

const MAX_PASSES = 8;
const STEP_MARGIN = 0.05;
/** The most the gain may be lowered, so the loudness stays well within
 * 1 LU of the target. */
const MAX_TRIM = 0.7;

const lin = (db: number) => 10 ** (db / 20);

async function encode(src: string, out: string, gainDb: number,
  ceilingDb: number, audio: { codec: string; kbps: number }) {
  await ffmpeg(["-i", src, "-map", "0", "-c:v", "copy", "-af",
    `volume=${gainDb.toFixed(3)}dB:precision=double,alimiter=limit=`
    + `${lin(ceilingDb).toFixed(5)}:attack=2:release=50:level=disabled`,
  "-ar",
  "48000", "-c:a", audio.codec === "PCM" ? "pcm_s16le" : "aac", "-b:a",
  `${audio.kbps}k`, "-map_metadata", "-1", "-fflags", "+bitexact",
  "-flags:a", "+bitexact", "-use_editlist", "0", "-movflags",
  "+faststart+negative_cts_offsets", out]);
}

/** Sets the film's sound to the target in place; null when the file
 * has no sound (or its loudness cannot be read). The true peak of the
 * ENCODED file is measured; while it is over the limit the ceiling the
 * peaks are held to is lowered by the excess (more each time a pass
 * does not help, and then the gain too, by a bounded amount) and the film encoded again
 * from the original, for at most MAX_PASSES encodes. */
export async function normaliseLoudness(file: string, t: LoudnessTarget,
  audio: { codec: string; kbps: number }): Promise<Normalised | null> {
  const before = await loudnessOf(file).catch(() => null);
  if (!before) return null;
  const out = `${file}.norm.mp4`;
  const base = t.targetLufs - before.integrated;
  let trim = 0;
  let ceiling = t.maxTruePeakDb;
  let after = null;
  let stalls = 0;
  let lastExcess = Infinity;
  const passes: Normalised["passes"] = [];
  for (let i = 1; i <= MAX_PASSES; i++) {
    const gain = base + trim;
    await encode(file, out, gain, ceiling, audio);
    after = await loudnessOf(out);
    if (!after) { fs.rmSync(out, { force: true }); return null; }
    passes.push({ pass: i, gainDb: gain, ceilingDb: ceiling, truePeakDb: after.truePeak,
      lufs: after.integrated });
    if (after.truePeak <= t.maxTruePeakDb) break;
    const excess = after.truePeak - t.maxTruePeakDb;
    if (i > 1 && excess >= lastExcess) stalls++;
    lastExcess = excess;
    ceiling -= Math.min(1, excess * (1 + Math.min(stalls, 1))
      + STEP_MARGIN);
    if (stalls) trim = Math.max(-MAX_TRIM, trim - excess / 2 - STEP_MARGIN);
  }
  fs.renameSync(out, file);
  return { beforeLufs: before.integrated, beforeTruePeakDb: before.truePeak,
    afterLufs: after!.integrated, afterTruePeakDb: after!.truePeak,
    targetLufs: t.targetLufs, maxTruePeakDb: t.maxTruePeakDb,
    headroomDb: HEADROOM, passes };
}

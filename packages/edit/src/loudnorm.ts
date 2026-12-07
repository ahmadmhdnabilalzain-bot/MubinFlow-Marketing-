// The mix, set to the profile's loudness at export: two passes (the
// first measures the film's sound, the second applies one gain that
// brings it to the target with the true peak under the limit) and the
// picture is copied, not touched. The measured values come back so
// that the act can keep them. A film with no sound is left alone.
import fs from "node:fs";
import { ff, ffmpeg } from "./ff";
import { loudnessOf } from "./probe";

export type LoudnessTarget = { targetLufs: number; maxTruePeakDb: number };

/** What the two passes measured and did. */
export type Normalised = {
  beforeLufs: number; beforeTruePeakDb: number;
  afterLufs: number; afterTruePeakDb: number;
  targetLufs: number; maxTruePeakDb: number;
  /** The margin under the limit kept for the audio encoder's own
   * overshoot, in dB. */
  headroomDb: number;
};

const HEADROOM = 1;
const num = (j: Record<string, string>, k: string) => Number(j[k]);

async function measure(file: string, t: LoudnessTarget) {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", `loudnorm=I=${t.targetLufs}:TP=${t.maxTruePeakDb
      - HEADROOM}:LRA=11:print_format=json`, "-f", "null", "-"]);
  const at = r.err.lastIndexOf("{");
  return JSON.parse(r.err.slice(at, r.err.indexOf("}", at) + 1)) as
    Record<string, string>;
}

/** Sets the film's sound to the target in place; null when the file
 * has no sound (or its loudness cannot be read). */
export async function normaliseLoudness(file: string, t: LoudnessTarget,
  audio: { codec: string; kbps: number }): Promise<Normalised | null> {
  const before = await loudnessOf(file).catch(() => null);
  if (!before) return null;
  const m = await measure(file, t);
  const out = `${file}.norm.mp4`;
  const tp = t.maxTruePeakDb - HEADROOM;
  await ffmpeg(["-i", file, "-map", "0", "-c:v", "copy", "-af",
    `loudnorm=I=${t.targetLufs}:TP=${tp}:LRA=11:measured_I=`
    + `${num(m, "input_i")}:measured_TP=${num(m, "input_tp")}:measured_LRA=`
    + `${num(m, "input_lra")}:measured_thresh=${num(m, "input_thresh")}:`
    + `offset=${num(m, "target_offset")}:linear=true`, "-ar", "48000",
  "-c:a", audio.codec === "PCM" ? "pcm_s16le" : "aac", "-b:a",
  `${audio.kbps}k`, "-map_metadata", "-1", "-fflags", "+bitexact",
  "-flags:a", "+bitexact", "-use_editlist", "0", "-movflags",
  "+faststart+negative_cts_offsets", out]);
  fs.renameSync(out, file);
  const after = await loudnessOf(file);
  if (!after) return null;
  return { beforeLufs: before.integrated, beforeTruePeakDb: before.truePeak,
    afterLufs: after.integrated, afterTruePeakDb: after.truePeak,
    targetLufs: t.targetLufs, maxTruePeakDb: t.maxTruePeakDb,
    headroomDb: HEADROOM };
}

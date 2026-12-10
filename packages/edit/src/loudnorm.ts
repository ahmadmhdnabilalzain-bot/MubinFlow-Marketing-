// The mix, set to the profile's loudness at export: one measured gain
// brings it to the target, the ENCODED file's true peak is measured
// and, while it is over the limit, the gain is lowered for a few
// milliseconds around each peak that is too high and the film is
// encoded again (a bounded number of passes, each one reported). The
// picture is copied, not touched. The measured values come back so
// that the act can keep them. A film with no sound is left alone.
import fs from "node:fs";
import { ff, ffmpeg } from "./ff";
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
  /** Each encode: the gain, the local dips applied, and what it measured. */
  passes: { pass: number; gainDb: number; dips: number; truePeakDb: number;
    lufs: number }[];
};

const HEADROOM = 0;
const MAX_PASSES = 8;
const WINDOW = 240; // samples at 48 kHz: 5 ms
const MARGIN_DB = 0.5;
const MAX_DIPS = 400;
/** Window index -> the depth (dB) the gain dips there. */
type Dips = Map<number, number>;

// the AAC encoder's priming: the sound comes out this much later
const AAC_DELAY = 1024;

const dipFilter = (d: Dips, delay: number) => [...d].map(([w, db]) =>
  `volume='pow(10,${(-db / 20).toFixed(4)}*exp(-pow((t-`
  + `${(((w + 0.5) * WINDOW - delay) / 48000).toFixed(4)})/0.004,2)))'`
  + ":eval=frame");

async function encode(src: string, out: string, gainDb: number,
  dips: Dips, audio: { codec: string; kbps: number }) {
  const af = [`volume=${gainDb.toFixed(3)}dB:precision=double`,
    ...(dips.size ? ["asetnsamples=n=48:p=0", ...dipFilter(dips,
    audio.codec === "PCM" ? 0 : AAC_DELAY)] : [])];
  await ffmpeg(["-i", src, "-map", "0", "-c:v", "copy", "-af",
    af.join(","), "-ar", "48000", "-c:a", audio.codec === "PCM"
      ? "pcm_s16le" : "aac", "-b:a", `${audio.kbps}k`, "-map_metadata",
    "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact",
    "-use_editlist", "0", "-movflags", "+faststart+negative_cts_offsets",
    out]);
}

/** The 5 ms windows of the encoded file whose peak is within the
 * margin of the limit, with how far each is above the margin line. */
async function loudWindows(file: string, limitDb: number) {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", `asetnsamples=n=${WINDOW}:p=0,astats=metadata=1:reset=`
    + "1,ametadata=print:key=lavfi.astats.Overall.Peak_level", "-f",
  "null", "-"]);
  const found: [number, number][] = [];
  const re = /frame:(\d+)\s.*\n.*Peak_level=(-?[\d.]+|-?inf)/g;
  for (const m of r.err.matchAll(re)) {
    const over = Number(m[2]) - (limitDb - MARGIN_DB);
    if (over > 0) found.push([Number(m[1]), over]);
  }
  return found;
}

/** Sets the film's sound to the target in place; null when the file
 * has no sound (or its loudness cannot be read). The true peak of the
 * ENCODED file is measured; while it is over the limit the gain is
 * dipped around the loud peaks and the film encoded again from the
 * original, for at most MAX_PASSES encodes. */
export async function normaliseLoudness(file: string, t: LoudnessTarget,
  audio: { codec: string; kbps: number }): Promise<Normalised | null> {
  const before = await loudnessOf(file).catch(() => null);
  if (!before) return null;
  const out = `${file}.norm.mp4`;
  const gain = t.targetLufs - before.integrated;
  const dips: Dips = new Map();
  let after = null;
  const passes: Normalised["passes"] = [];
  for (let i = 1; i <= MAX_PASSES; i++) {
    await encode(file, out, gain, dips, audio);
    after = await loudnessOf(out);
    if (!after) { fs.rmSync(out, { force: true }); return null; }
    passes.push({ pass: i, gainDb: gain, dips: dips.size,
      truePeakDb: after.truePeak, lufs: after.integrated });
    if (after.truePeak <= t.maxTruePeakDb) break;
    for (const [w, over] of await loudWindows(out, t.maxTruePeakDb)) {
      if (dips.size < MAX_DIPS) dips.set(w, (dips.get(w) ?? 0) + over);
    }
  }
  fs.renameSync(out, file);
  return { beforeLufs: before.integrated, beforeTruePeakDb: before.truePeak,
    afterLufs: after!.integrated, afterTruePeakDb: after!.truePeak,
    targetLufs: t.targetLufs, maxTruePeakDb: t.maxTruePeakDb,
    headroomDb: HEADROOM, passes };
}

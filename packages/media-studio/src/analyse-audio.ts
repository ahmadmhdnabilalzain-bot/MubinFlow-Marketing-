// The sound parts of an analysis: loudness, the mono sum, clipping
// and silences. Each is measured from the file's audio with FFmpeg.
import type { MarketingAnalysis } from "@payroll/contract";
import { ebu, ff } from "./ff";

type Parts = MarketingAnalysis["parts"];
type Missing = { status: "missing"; why: string };
const why = (w: string): Missing => ({ status: "missing", why: w });

const SILENCE_DB = -50;
const CLIP_DB = -0.1;

/** Quiet stretches of at least half a second, below -50 dBFS. */
async function silences(file: string) {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", `silencedetect=noise=${SILENCE_DB}dB:d=0.5`, "-f",
    "null", "-"]);
  const starts = [...r.err.matchAll(/silence_start: (-?[\d.]+)/g)]
    .map((m) => Number(m[1]));
  const ends = [...r.err.matchAll(/silence_end: ([\d.]+)/g)]
    .map((m) => Number(m[1]));
  return starts.map((s, i) => ({ startMs: Math.max(0, Math.round(s * 1000)),
    lengthMs: Math.max(0, Math.round(((ends[i] ?? s) - s) * 1000)),
    levelDbfs: SILENCE_DB }));
}

/** Tenth-of-a-second windows whose peak reaches -0.1 dBFS, joined. */
async function clipping(file: string) {
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", "aresample=48000,asetnsamples=n=4800:p=0,astats=metadata"
    + "=1:reset=1,ametadata=print:key=lavfi.astats.Overall.Peak_level:file=-",
  "-f", "null", "-"]);
  const times = [...r.out.matchAll(/pts_time:(-?[\d.]+)/g)]
    .map((m) => Number(m[1]));
  const peaks = [...r.out.matchAll(/Peak_level=(-?[\d.]+|-?inf)/g)]
    .map((m) => Number(m[1]));
  const hot = times.flatMap((t, i) => (peaks[i] ?? -200) >= CLIP_DB
    ? [Math.round(t * 1000)] : []);
  const ranges: { startMs: number; endMs: number }[] = [];
  for (const t of hot) {
    const last = ranges[ranges.length - 1];
    if (last && t <= last.endMs) last.endMs = t + 100;
    else ranges.push({ startMs: t, endMs: t + 100 });
  }
  return ranges;
}

/** The sound parts, present or missing. */
export async function audioParts(file: string): Promise<Pick<Parts,
  "loudness" | "monoSumLoudness" | "clippingAndSilence">> {
  const mix = await ebu(file);
  const mono = await ebu(file, "aformat=channel_layouts=mono");
  let clip: Parts["clippingAndSilence"];
  try {
    clip = { status: "present", clipping: await clipping(file),
      silences: await silences(file) };
  } catch { clip = why("the sound could not be scanned"); }
  const clamp = (x: number) => Math.max(-200, Math.min(20, x));
  return {
    loudness: mix ? { status: "present", clips: [{ clip: "mix",
      integratedLufs: clamp(mix.integrated), truePeakDbtp:
      clamp(mix.truePeak), rangeLu: Math.max(0, mix.range) }] }
      : why("the loudness could not be read"),
    monoSumLoudness: mono ? { status: "present",
      integratedLufs: clamp(mono.integrated) }
      : why("the mono sum could not be read"),
    clippingAndSilence: clip,
  };
}

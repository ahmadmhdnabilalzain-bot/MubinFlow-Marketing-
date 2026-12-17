// Loudness and true peak through ffmpeg's ebur128 filter. The summary
// is read by the parser in packages/audio-check (read only), so our
// numbers and the film mix check agree. Clips are padded to one second
// first (see targets.mjs).
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { parseEbur128 } from
  "../../../packages/audio-check/src/loudness.ts";

const run = promisify(execFile);

export async function measure(file) {
  const r = await run("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-af", "apad=whole_dur=1,ebur128=peak=true", "-f", "null", "-"],
  { maxBuffer: 1 << 26 });
  const m = parseEbur128(String(r.stderr));
  if (!m) throw new Error(`no loudness summary for ${file}`);
  return { lufs: m.lufs, truePeakDb: m.truePeakDb };
}

/** Gain in dB that brings a clip to target, held under the ceiling. */
export function gainFor(m, t) {
  const toTarget = t.lufs - m.lufs;
  const toCeiling = t.tp - m.truePeakDb;
  return { db: Math.min(toTarget, toCeiling),
    limited: toCeiling < toTarget };
}

export async function encodeMp3(wav, mp3) {
  await run("ffmpeg", ["-hide_banner", "-y", "-i", wav, "-codec:a",
    "libmp3lame", "-b:a", "192k", "-id3v2_version", "0",
    "-write_xing", "0", mp3]);
}

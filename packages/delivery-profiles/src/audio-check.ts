// The checker for audio rows: a spot as a sound file. It reads the
// file with the first set's measuring and holds it to the row.
import type { CheckOptions, CheckResult } from "./check";
import { measureFile, type Measured } from "./measure";
import { extraStaleness, isHard } from "./market-check";
import type { ExtraProfile } from "./market-core";
import { f, listed, n, outside, type Finding } from "./rules";

const FORMAT: Record<string, string> = { mp3: "mp3", wav: "wav",
  ogg: "ogg", mpeg: "mp3", flac: "flac" };

function soundRules(m: Measured, p: ExtraProfile): Finding[] {
  const out = listed("formats", "file type",
    FORMAT[m.format] ?? m.format, p.formats);
  if (m.durationS !== undefined) out.push(...outside("lengthSeconds",
    "length", "s", m.durationS, p.lengthSeconds));
  out.push(...outside("fileBytes", "file", "bytes", m.bytes, p.fileBytes));
  const a = m.audio, want = p.audio;
  if (!a) return [...out, f("audio.required", "the file has no sound")];
  out.push(...listed("audio.channels", "channels", a.channels,
    want?.channels));
  out.push(...listed("audio.sampleRateHz.oneOf", "sample rate",
    a.sampleRateHz, want?.sampleRateHz?.oneOf));
  const coded = !a.codec.startsWith("pcm");
  if (coded && a.bitRateKbps !== undefined) out.push(...outside(
    "audio.bitRateKbps", "bit rate", "kbps", a.bitRateKbps,
    want?.bitRateKbps));
  return out;
}

function loudRules(m: Measured, p: ExtraProfile): Finding[] {
  const l = p.loudness;
  if (!l || !m.loudness) return [];
  const out: Finding[] = [];
  const off = m.loudness.integratedLufs - l.targetLufs;
  if (Math.abs(off) > l.toleranceLu) out.push(f("loudness",
    `loudness is ${n(m.loudness.integratedLufs)} LUFS; the target is `
    + `${l.targetLufs} LUFS within ${l.toleranceLu} LU`));
  if (m.loudness.truePeakDb > l.maxTruePeakDb) out.push(f(
    "loudness.maxTruePeakDb", `peak is ${n(m.loudness.truePeakDb)} dB; `
    + `the limit is ${l.maxTruePeakDb} dBTP`));
  return out;
}

/** Holds a measured sound file against an audio row. */
export function checkAudioMeasured(m: Measured, p: ExtraProfile,
  o: CheckOptions = {}): CheckResult {
  const found = [...soundRules(m, p), ...loudRules(m, p)];
  const hard = found.filter((x) => isHard(p, x));
  const notMeasured = p.loudness && !m.loudness ? ["loudness"] : [];
  return { profile: p.id, ok: hard.length === 0,
    differences: hard.map((x) => x.message),
    advice: found.filter((x) => !hard.includes(x)).map((x) => x.message),
    notMeasured, stale: extraStaleness(p, o), measured: m };
}

export async function checkAudioFile(file: string, p: ExtraProfile,
  o: CheckOptions = {}): Promise<CheckResult> {
  return checkAudioMeasured(await measureFile(file), p, o);
}

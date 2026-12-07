// Rules for the video's coding, the colour, the sound.
import type { Measured } from "./measure";
import { f, listed, n, outside, type Finding } from "./rules";
import type { DeliveryProfile as P } from "./types";

export function videoRules(m: Measured, p: P): Finding[] {
  const v = p.video;
  const out: Finding[] = [];
  if (!v || m.kind !== "video") return out;
  if (v.progressive && m.progressive === false) out.push(f(
    "video.progressive", "the picture is interlaced; it must be progressive"));
  if (v.chroma420 && m.pixFmt && !m.pixFmt.startsWith("yuv420")) out.push(f(
    "video.chroma420", `pixel format is ${m.pixFmt}; it must be 4:2:0`));
  if (v.bt709 && m.bt709 === false) out.push(f("video.bt709",
    "the colour matrix is not BT.709"));
  if (v.noEditLists && m.editLists) out.push(f("video.noEditLists",
    "the file has an edit list; it must have none"));
  if (v.fastStart && m.fastStart === false) out.push(f("video.fastStart",
    "the index (moov) is after the media data; it must come first"));
  return out;
}

export function imageRules(m: Measured, p: P): Finding[] {
  if (m.kind === "image" && p.image?.srgb && m.srgb === false) {
    return [f("image.srgb", "the colour profile is not sRGB")];
  }
  return [];
}

export function audioRules(m: Measured, p: P): Finding[] {
  const a = p.audio;
  if (!a || m.kind !== "video") return [];
  if (!m.audio) return a.required ? [f("audio.required",
    "the file has no sound; the profile needs it")] : [];
  const s = m.audio;
  const out = [...listed("audio.codec", "audio codec", s.codec, a.codec),
    ...listed("audio.channels", "audio channels", s.channels, a.channels),
    ...listed("audio.sampleRateHz.oneOf", "sample rate", s.sampleRateHz,
      a.sampleRateHz?.oneOf)];
  const r = a.sampleRateHz;
  if (r?.max && s.sampleRateHz > r.max) out.push(f(
    "audio.sampleRateHz.max", `sample rate is ${s.sampleRateHz} Hz; the `
    + `profile allows at most ${r.max}`));
  if (r?.deliver && s.sampleRateHz !== r.deliver) out.push(f(
    "audio.sampleRateHz.deliver", `sample rate is ${s.sampleRateHz} Hz; `
    + `the rate to deliver is ${r.deliver}`));
  if (s.bitRateKbps !== undefined) out.push(...outside(
    "audio.bitRateKbps", "audio bit rate", "kbps", s.bitRateKbps,
    a.bitRateKbps));
  return out;
}

export function loudnessRules(m: Measured, p: P): Finding[] {
  const l = p.loudness;
  if (!l || !m.audio) return [];
  if (!m.loudness) return [];
  const out: Finding[] = [];
  const off = m.loudness.integratedLufs - l.targetLufs;
  if (Math.abs(off) > l.toleranceLu) out.push(f("loudness", `loudness is `
    + `${n(m.loudness.integratedLufs)} LUFS, ${off < 0 ? "quieter"
      : "louder"} than the target of ${l.targetLufs} LUFS by more than `
    + `${l.toleranceLu} LU${l.toleranceJudgement ? " (a judgement)" : ""}`
    + ` (${l.toleranceBasis ?? "the profile's own"})`));
  if (m.loudness.truePeakDb > l.maxTruePeakDb) out.push(f("loudness",
    `peak is ${n(m.loudness.truePeakDb)} dB; the limit is `
    + `${l.maxTruePeakDb} dB`));
  return out;
}

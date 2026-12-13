// The sound of a reel: the voice laid at each beat, music ducked under
// it, a sound effect at each cut, all mixed and brought to the
// network's loudness target. The mix is measured with audio-check and
// judged against the delivery profile's target and true-peak ceiling.
import path from "node:path";
import { duck, judgeLoudness, measureLoudness, type LoudnessTarget }
  from "@payroll/marketing-audio-check";
import type { CaptionWord } from "@payroll/marketing-delivery-profiles";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { ffmpeg } from "./ff";
import type { Ledger } from "./ledger";
import type { Log } from "./log";
import type { Seams } from "./types";

export interface Sound {
  file: string; lufs: number; truePeakDb: number;
  /** Spoken words on the film's clock. */
  words: { beat: number; words: CaptionWord[] }[];
}

/** The loudness aim: the profile's target, nudged up half a unit so the
 * result sits inside both the profile's tolerance and the gate's
 * window of -14 to -9. */
export const AIM_NUDGE = 0.5;

async function voiceBed(spec: PieceSpec, seams: Seams, led: Ledger,
  dir: string, log: Log) {
  const words: Sound["words"] = [];
  const parts: { file: string; at: number }[] = [];
  const v = spec.voice;
  for (const [i, b] of spec.beats.entries()) {
    if (!v || !b.voice) continue;
    led.allow("voice", 0);
    const said = await seams.voice.speak({ beat: i, text: b.voice,
      lang: v.lang, gender: v.gender }, dir);
    led.charge("voice", said.costAedMicros);
    parts.push({ file: said.file, at: b.t });
    words.push({ beat: i, words: said.words.map((w) => ({ ...w,
      start: w.start + b.t, end: w.end + b.t })) });
    log.add("sound", `voice beat ${i + 1}: ${said.seconds.toFixed(2)} s`);
  }
  return { parts, words };
}

/** Each part delayed to its time, summed to one track of `total` s. */
async function lay(parts: { file: string; at: number }[], total: number,
  out: string) {
  const ins = parts.flatMap((p) => ["-i", p.file]);
  const chain = parts.map((p, i) => `[${i}:a]aformat=sample_rates=48000:`
    + `channel_layouts=stereo,adelay=${Math.round(p.at * 1000)}:all=1`
    + `[d${i}]`).join(";");
  const mix = parts.map((_, i) => `[d${i}]`).join("")
    + `amix=inputs=${parts.length}:normalize=0,apad=whole_dur=${total},`
    + `atrim=0:${total}[o]`;
  await ffmpeg([...ins, "-filter_complex", `${chain};${mix}`, "-map",
    "[o]", out]);
}

/** Gain and limit toward `aim`, up to three passes; returns the last. */
async function toTarget(file: string, out: string, t: LoudnessTarget,
  aim: number) {
  let src = file;
  for (let pass = 1; pass <= 3; pass++) {
    const m = await measureLoudness(src);
    const gain = aim - m.lufs;
    const dst = path.join(path.dirname(out), `norm-${pass}.wav`);
    const ceil = 10 ** ((t.maxTruePeakDb - 3) / 20);
    await ffmpeg(["-i", src, "-af", `volume=${gain}dB,alimiter=limit=`
      + `${ceil}:level=disabled`, "-ar", "48000", dst]);
    src = dst;
    const r = judgeLoudness(await measureLoudness(src), { ...t,
      toleranceLu: 0.3, targetLufs: aim });
    if (r.passed) break;
  }
  await ffmpeg(["-i", src, out]);
}

export async function makeSound(spec: PieceSpec, seams: Seams,
  led: Ledger, dir: string, target: LoudnessTarget, log: Log):
Promise<Sound> {
  const total = spec.durationS ?? 0;
  const { parts, words } = await voiceBed(spec, seams, led, dir, log);
  const tracks: { file: string; at: number }[] = [];
  const voice = path.join(dir, "voice-bed.wav");
  if (parts.length) { await lay(parts, total, voice); }
  let bed = voice;
  if (spec.music) {
    led.allow("music", 0);
    const m = await seams.sound.music(total, dir);
    led.charge("music", m.costAedMicros);
    bed = path.join(dir, "bed.wav");
    if (parts.length) await duck(m.file, voice, bed);
    else await ffmpeg(["-i", m.file, bed]);
    log.add("sound", "music laid and ducked under the voice");
  }
  const fx = await effects(spec, seams, led, dir, log);
  tracks.push(...fx);
  const mixed = path.join(dir, "mixed.wav");
  await mixAll(bed, parts.length > 0 || spec.music, tracks, total, mixed);
  const out = path.join(dir, "master.wav");
  await toTarget(mixed, out, target, target.targetLufs + AIM_NUDGE);
  const m = await measureLoudness(out);
  log.add("sound", `master ${m.lufs} LUFS, true peak ${m.truePeakDb} dB `
    + `(target ${target.targetLufs}, ceiling ${target.maxTruePeakDb})`);
  return { file: out, lufs: m.lufs, truePeakDb: m.truePeakDb, words };
}

async function effects(spec: PieceSpec, seams: Seams, led: Ledger,
  dir: string, log: Log) {
  const out: { file: string; at: number }[] = [];
  for (const [i, b] of spec.beats.entries()) {
    if (i === 0) continue;
    led.allow("sfx", 0);
    const e = await seams.sound.effect(`cut${i}`, 0.5, dir);
    led.charge("sfx", e.costAedMicros);
    out.push({ file: e.file, at: Math.max(0, b.t - 0.1) });
  }
  log.add("sound", `${out.length} sound effects at the cuts`);
  return out;
}

async function mixAll(bed: string, hasBed: boolean,
  fx: { file: string; at: number }[], total: number, out: string) {
  const extra = path.join(path.dirname(out), "fx.wav");
  if (fx.length) await lay(fx, total, extra);
  const ins = [...(hasBed ? [bed] : []), ...(fx.length ? [extra] : [])];
  if (!ins.length) throw new Error("a reel needs some sound");
  await ffmpeg([...ins.flatMap((f) => ["-i", f]), "-filter_complex",
    `${ins.map((_, i) => `[${i}:a]aformat=channel_layouts=stereo`
      + `:sample_rates=48000[a${i}]`).join(";")};${ins.map((_, i) =>
      `[a${i}]`).join("")}amix=inputs=${ins.length}:normalize=0[o]`,
    "-map", "[o]", out]);
}

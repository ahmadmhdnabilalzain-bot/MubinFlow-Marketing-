// Every generated sound is measured before anyone uses it: silence at
// both ends and inside, clipping, true peak, integrated loudness,
// length against the ask and, for a voice line, the word error rate
// of a speech-to-text pass against the script. Each measure has a
// named threshold and reports its number whether it passes or not.
// Idea source: the open soundbox project's per-render quality check.
import { plain } from "./stt-compare";
import {
  decode, loudness, readSamples,
} from "./take-measure";
import type { SttAudio, SttOptions, SttResult } from "./stt-types";

export type TakeKind = "voice" | "effect" | "music";

/** The limits of one kind. Working figures, tuned with evidence. */
export type Limits = {
  /** Integrated loudness aimed at (LUFS) and how far it may sit off. */
  targetLufs: number; lufsTolerance: number;
  /** Silence allowed before the first and after the last sound. */
  maxLeadSeconds: number; maxTrailSeconds: number;
  /** A silent run inside the sound this long fails. */
  maxGapSeconds: number;
  /** Length may differ from the ask by this share of the ask. */
  lengthTolerance: number;
};

export const LIMITS: Record<TakeKind, Limits> = {
  voice: { targetLufs: -19, lufsTolerance: 3, maxLeadSeconds: 0.5,
    maxTrailSeconds: 1, maxGapSeconds: 1.2, lengthTolerance: 0.15 },
  effect: { targetLufs: -20, lufsTolerance: 6, maxLeadSeconds: 0.15,
    maxTrailSeconds: 1, maxGapSeconds: 2, lengthTolerance: 0.2 },
  music: { targetLufs: -18, lufsTolerance: 5, maxLeadSeconds: 0.3,
    maxTrailSeconds: 1.5, maxGapSeconds: 1, lengthTolerance: 0.1 },
};
/** True peak above this (dBTP) fails, for every kind. */
export const TRUE_PEAK_MAX_DBTP = -1;
/** More samples than this at full scale is clipping. */
export const CLIP_MAX_SAMPLES = 5;
/** Silent runs shorter than this are not counted as gaps. */
const MIN_GAP_SECONDS = 0.1;
/** Share of script words wrong, over the script's words, that fails. */
export const WER_MAX = 0.15;

/** One measure: its number, its limit in words, and the verdict. */
export type Measure = {
  name: "lead-silence" | "trail-silence" | "gap" | "clipping"
    | "true-peak" | "loudness" | "length" | "word-error-rate";
  value: number; limit: string; pass: boolean;
};
export type TakeReport = {
  kind: TakeKind; pass: boolean; measures: Measure[];
  /** What the speech-to-text pass heard, for a voice line. */
  heard?: string;
};

export type Transcribe = (a: SttAudio, o?: SttOptions) =>
  Promise<SttResult>;
type Ask = { wantedSeconds: number } & (
  | { kind: "effect" | "music" }
  | { kind: "voice"; script: string; transcribe: Transcribe;
      language?: "en" | "ar"; mime?: string });

/** Share of script words wrong: edits over the script's word count. */
export function wordErrorRate(script: string, heard: string): number {
  const words = (s: string) => s.split(/\s+/).map(plain)
    .filter((w) => w !== "");
  const a = words(script);
  const b = words(heard);
  if (a.length === 0) throw new Error("the script holds no words");
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min((row[j] ?? 0) + 1, (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return (row[b.length] ?? 0) / a.length;
}

const m = (name: Measure["name"], value: number, limit: string,
  pass: boolean): Measure => ({ name, value: Math.round(value * 100) / 100,
  limit, pass });

/** Measures a generated file against what was asked. Throws when the
 * audio cannot be read or the speech-to-text pass fails: a take is
 * never passed for want of a reading. */
export async function checkTake(bytes: Uint8Array, ask: Ask):
Promise<TakeReport> {
  const L = LIMITS[ask.kind];
  const s = readSamples(await decode(bytes), MIN_GAP_SECONDS);
  const l = await loudness(bytes);
  const off = Math.abs(l.lufs - L.targetLufs);
  const gap = s.gaps[s.gaps.length - 1] ?? 0;
  const drift = Math.abs(s.seconds - ask.wantedSeconds)
    / ask.wantedSeconds;
  const measures = [
    m("lead-silence", s.leadSilence, `at most ${L.maxLeadSeconds} s`,
      s.leadSilence <= L.maxLeadSeconds),
    m("trail-silence", s.trailSilence, `at most ${L.maxTrailSeconds} s`,
      s.trailSilence <= L.maxTrailSeconds),
    m("gap", gap, `under ${L.maxGapSeconds} s inside the sound`,
      gap < L.maxGapSeconds),
    m("clipping", s.clipped, `at most ${CLIP_MAX_SAMPLES} samples`,
      s.clipped <= CLIP_MAX_SAMPLES),
    m("true-peak", l.truePeak, `at most ${TRUE_PEAK_MAX_DBTP} dBTP`,
      l.truePeak <= TRUE_PEAK_MAX_DBTP),
    m("loudness", l.lufs, `${L.targetLufs} LUFS within ${
      L.lufsTolerance}`, off <= L.lufsTolerance),
    m("length", s.seconds, `${ask.wantedSeconds} s within ${
      Math.round(L.lengthTolerance * 100)}%`, drift <= L.lengthTolerance),
  ];
  if (ask.kind !== "voice") return { kind: ask.kind,
    pass: measures.every((x) => x.pass), measures };
  const heard = await hear(bytes, ask);
  const wer = wordErrorRate(ask.script, heard);
  measures.push(m("word-error-rate", wer, `at most ${WER_MAX}`,
    wer <= WER_MAX));
  return { kind: "voice", pass: measures.every((x) => x.pass),
    measures, heard };
}

async function hear(bytes: Uint8Array,
  ask: Extract<Ask, { kind: "voice" }>): Promise<string> {
  const r = await ask.transcribe({ bytes, name: "take",
    mime: ask.mime ?? "audio/mpeg" },
  ask.language === undefined ? {} : { language: ask.language });
  if (!r.ok) throw new Error(`speech to text failed: ${r.message}`);
  return r.transcript.words.map((w) => w.text).join(" ");
}

// The whole check: read-back of the words, then loudness, then one
// verdict. `failed` wins over `unsure`, which wins over `passed`. A
// line that fails is avoided or left out by the caller; nothing here
// rewrites it.
import { align, type Alignment } from "./align";
import { judgeLoudness, measureLoudness, type Loudness,
  type LoudnessResult, type LoudnessTarget } from "./loudness";
import { normalise, type Lang } from "./normalise";
import type { Transcriber } from "./transcribe";

export type Verdict = "passed" | "failed" | "unsure";
export type ReadBack = { verdict: Verdict; reason: string;
  alignment?: Alignment; heardText?: string };
export type Report = { verdict: Verdict; readBack: ReadBack;
  loudness?: LoudnessResult & { verdict: Verdict } };

export type CheckInput = {
  file: string; script: string; lang: Lang;
  target?: LoudnessTarget;
  /** Error rate up to which the read-back passes (default 0.08). */
  passWer?: number;
  /** Error rate above which it fails (default 0.25); between: unsure. */
  failWer?: number;
};
export type Deps = { transcriber: Transcriber;
  measure?: (file: string) => Promise<Loudness> };

async function readBack(i: CheckInput, t: Transcriber): Promise<ReadBack> {
  const expected = normalise(i.script, i.lang);
  if (expected.length === 0) {
    return { verdict: "unsure", reason: "the script has no words" };
  }
  let got;
  try { got = await t.transcribe(i.file, i.lang); }
  catch (e) {
    return { verdict: "unsure", reason: `no transcript: ${
      e instanceof Error ? e.message : String(e)}` };
  }
  const heard = got.words.flatMap((w) => normalise(w.word, i.lang)
    .map((word) => ({ word, start: w.start, end: w.end })));
  const a = align(expected, heard);
  const pass = i.passWer ?? 0.08;
  const fail = i.failWer ?? 0.25;
  const v: Verdict = a.wer <= pass ? "passed" : a.wer > fail
    ? "failed" : "unsure";
  return { verdict: v, alignment: a, heardText: got.text,
    reason: `${a.diffs.length} differences in ${a.expected} words `
      + `(rate ${a.wer.toFixed(3)})` };
}

const rank: Record<Verdict, number> = { passed: 0, unsure: 1, failed: 2 };

export async function checkAudio(i: CheckInput, d: Deps): Promise<Report> {
  const rb = await readBack(i, d.transcriber);
  let loud: Report["loudness"];
  if (i.target) {
    try {
      const m = await (d.measure ?? measureLoudness)(i.file);
      const r = judgeLoudness(m, i.target);
      loud = { ...r, verdict: r.passed ? "passed" : "failed" };
    } catch (e) {
      loud = { lufs: NaN, truePeakDb: NaN, rangeLu: 0, target: i.target,
        passed: false, verdict: "unsure", reasons: [`not measured: ${
          e instanceof Error ? e.message : String(e)}`] };
    }
  }
  const all = [rb.verdict, ...(loud ? [loud.verdict] : [])];
  const verdict = all.reduce((a, b) => (rank[b] > rank[a] ? b : a));
  return { verdict, readBack: rb, ...(loud ? { loudness: loud } : {}) };
}

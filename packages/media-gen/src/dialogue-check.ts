// Reads a made dialogue clip back (cap map video-b, cm-vb-dialogue-
// shot): the words the clip says against the script's words (the
// audio-check alignment), and whether the last word ends inside the
// take, so a line the take cut off is named. The clip is read by the
// transcriber handed in; nothing is rewritten here.
import {
  align, normalise, type Alignment, type Lang, type Transcriber,
  type Verdict,
} from "@payroll/marketing-audio-check";
import { splitPauses } from "./speech-timing";

export type DialogueCheckIn = { file: string; script: string; lang: Lang;
  /** The take's length in seconds; the last word must end inside it. */
  seconds: number;
  /** Word error rate up to which it passes (0.08) and above which it
   * fails (0.25); between, unsure. */
  passWer?: number; failWer?: number };
export type DialogueReport = { verdict: Verdict; reason: string;
  alignment?: Alignment; heardText?: string; lastWordEnds?: number;
  cutOff: boolean };

/** Compares the clip's spoken words with the script. */
export async function checkDialogue(i: DialogueCheckIn,
  t: Transcriber): Promise<DialogueReport> {
  const expected = normalise(splitPauses(i.script).text, i.lang);
  if (expected.length === 0) return { verdict: "unsure", cutOff: false,
    reason: "the script has no words" };
  let got;
  try { got = await t.transcribe(i.file, i.lang); }
  catch (e) {
    return { verdict: "unsure", cutOff: false, reason: `no transcript: ${
      e instanceof Error ? e.message : String(e)}` };
  }
  const heard = got.words.flatMap((w) => normalise(w.word, i.lang)
    .map((word) => ({ word, start: w.start, end: w.end })));
  const a = align(expected, heard);
  const last = heard.at(-1)?.end;
  const cutOff = last !== undefined && last > i.seconds + 0.05;
  const pass = i.passWer ?? 0.08;
  const fail = i.failWer ?? 0.25;
  const v: Verdict = cutOff || a.wer > fail ? "failed"
    : a.wer <= pass ? "passed" : "unsure";
  return { verdict: v, alignment: a, heardText: got.text, cutOff,
    ...(last === undefined ? {} : { lastWordEnds: last }),
    reason: `${a.diffs.length} differences in ${a.expected} words `
      + `(rate ${a.wer.toFixed(3)})${cutOff
        ? `; the last word ends at ${last!.toFixed(2)} s, after the take`
        + ` of ${i.seconds} s` : ""}` };
}

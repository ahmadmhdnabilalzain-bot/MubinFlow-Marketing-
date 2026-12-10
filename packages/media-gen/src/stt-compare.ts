// The cross-check: two transcripts of the same audio, compared word
// by word. It reports how much they agree and where they part, so a
// person or a later step looks at the places that differ. It does not
// pick a winner; the main service's words are the ones used.
import type { Transcript } from "./stt-types";

export type Disagreement = {
  /** Seconds in the main transcript where the words part. */
  at: number; main: string; other: string;
};
export type Agreement = {
  /** Words that match, over the longer transcript's word count. */
  wordMatch: number;
  /** Mean gap in seconds between matched words' starts. */
  meanStartGap: number;
  differences: Disagreement[];
};

/** Lower case, marks and tashkeel removed, so spelling style does not
 * count as a difference. Arabic letters are kept as they are. */
export function plain(s: string): string {
  return s.normalize("NFKD")
    .replace(/[ً-ٰٟـ‎‏]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
}

/** Compares `main` with `other` by the longest common run of words. */
export function crossCheck(main: Transcript, other: Transcript):
Agreement {
  const a = main.words.map((w) => plain(w.text));
  const b = other.words.map((w) => plain(w.text));
  const t: number[][] = Array.from({ length: a.length + 1 },
    () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      t[i]![j] = a[i] === b[j] ? t[i + 1]![j + 1]! + 1
        : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
    }
  }
  const diff: Disagreement[] = [];
  let i = 0, j = 0, matched = 0, gap = 0;
  const push = (k: number, x: string, y: string) => diff.push({
    at: main.words[Math.min(k, main.words.length - 1)]?.start ?? 0,
    main: x, other: y });
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      matched++;
      gap += Math.abs(main.words[i]!.start - other.words[j]!.start);
      i++; j++;
    } else if (t[i + 1]![j]! >= t[i]![j + 1]!) {
      push(i, main.words[i]!.text, ""); i++;
    } else { push(i, "", other.words[j]!.text); j++; }
  }
  for (; i < a.length; i++) push(i, main.words[i]!.text, "");
  for (; j < b.length; j++) push(i, "", other.words[j]!.text);
  const longest = Math.max(a.length, b.length);
  return { wordMatch: longest ? matched / longest : 1,
    meanStartGap: matched ? gap / matched : 0, differences: diff };
}

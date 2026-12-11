// Word alignment: the longest run of source words found, in order, in
// what the OCR read. Words outside it did not read back in place.
import { reverseWord } from "./normalise";

export type Pair = { src: number; got: number };

export function lcs(a: string[], b: string[]): Pair[] {
  const n = a.length;
  const m = b.length;
  const t: number[][] = Array.from({ length: n + 1 },
    () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      t[i]![j] = a[i] === b[j] ? t[i + 1]![j + 1]! + 1
        : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
    }
  }
  const out: Pair[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push({ src: i++, got: j++ }); continue; }
    if (t[i + 1]![j]! >= t[i]![j + 1]!) i++; else j++;
  }
  return out;
}

export type Diagnosis = "ok" | "unread" | "letters-reversed";

/** What became of each source word: read in place, read with its
 *  letters turned round, or not read. */
export function diagnose(src: string[], got: string[]): {
  pairs: Pair[]; kinds: Diagnosis[]; orderReversed: boolean } {
  const pairs = lcs(src, got);
  const read = new Set(pairs.map((p) => p.src));
  const gotSet = new Set(got);
  const kinds = src.map((w, i): Diagnosis => {
    if (read.has(i)) return "ok";
    return w.length > 1 && gotSet.has(reverseWord(w))
      && reverseWord(w) !== w ? "letters-reversed" : "unread";
  });
  const bag = (x: string[]) => [...x].sort().join(" ");
  const orderReversed = src.length >= 3 && pairs.length < src.length - 1
    && bag(src) === bag(got) && lcs([...src].reverse(), got).length
      > pairs.length;
  return { pairs, kinds, orderReversed };
}

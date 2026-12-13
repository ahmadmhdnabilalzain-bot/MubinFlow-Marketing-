// Word by word comparison of what the script says and what was heard.
// A minimum-edit alignment gives three kinds of difference: a word
// missing from the audio, an extra word in it, a word changed.
export type Heard = { word: string; start: number; end: number };
export type Diff =
  | { kind: "missing"; expected: string; at: number }
  | { kind: "extra"; heard: string; start: number; end: number }
  | { kind: "changed"; expected: string; heard: string; start: number;
    end: number };

export type Alignment = { diffs: Diff[]; matched: number;
  expected: number; wer: number };

type Step = "match" | "sub" | "del" | "ins";

function table(a: string[], b: Heard[]) {
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    d.push(new Array<number>(b.length + 1).fill(0));
    d[i]![0] = i;
  }
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]!.word ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j - 1]! + same, d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1);
    }
  }
  return d;
}

function walk(a: string[], b: Heard[], d: number[][]): Step[] {
  const steps: Step[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const cur = d[i]![j]!;
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]!.word
      && cur === d[i - 1]![j - 1]!) { steps.push("match"); i--; j--; }
    else if (i > 0 && cur === d[i - 1]![j]! + 1) { steps.push("del"); i--; }
    else if (j > 0 && cur === d[i]![j - 1]! + 1) { steps.push("ins"); j--; }
    else { steps.push("sub"); i--; j--; }
  }
  return steps.reverse();
}

/** Compares the script's words with the heard words and their times. */
export function align(expected: string[], heard: Heard[]): Alignment {
  const steps = walk(expected, heard, table(expected, heard));
  const diffs: Diff[] = [];
  let i = 0;
  let j = 0;
  let matched = 0;
  for (const s of steps) {
    const h = heard[j];
    const at = h?.start ?? heard[j - 1]?.end ?? 0;
    if (s === "match") { matched++; i++; j++; }
    else if (s === "sub") {
      diffs.push({ kind: "changed", expected: expected[i]!,
        heard: h!.word, start: h!.start, end: h!.end }); i++; j++;
    } else if (s === "del") {
      diffs.push({ kind: "missing", expected: expected[i]!, at }); i++;
    } else {
      diffs.push({ kind: "extra", heard: h!.word, start: h!.start,
        end: h!.end }); j++;
    }
  }
  const wer = expected.length === 0
    ? (heard.length === 0 ? 0 : 1) : diffs.length / expected.length;
  return { diffs, matched, expected: expected.length, wer };
}

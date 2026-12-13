import {
  addCredit,
  scaleTo,
  valueOf,
  type Credit,
  type Journey,
} from "./types";

const START = "(start)";
const CONV = "(conversion)";
const NULL = "(null)";

type Matrix = Map<string, Map<string, number>>;

/** Transition probabilities, with journey weight 1 per journey. */
export function transitions(js: Journey[]): Matrix {
  const counts: Matrix = new Map();
  const bump = (a: string, b: string) => {
    const row = counts.get(a) ?? new Map<string, number>();
    row.set(b, (row.get(b) ?? 0) + 1);
    counts.set(a, row);
  };
  for (const j of js) {
    const seq = [START, ...j.path, j.converted ? CONV : NULL];
    for (let i = 0; i + 1 < seq.length; i++) bump(seq[i]!, seq[i + 1]!);
  }
  for (const row of counts.values()) {
    const n = [...row.values()].reduce((a, b) => a + b, 0);
    for (const [k, v] of row) row.set(k, v / n);
  }
  return counts;
}

/** Probability of reaching conversion from start, solved exactly. */
export function conversionProbability(m: Matrix, removed?: string): number {
  const states = [...m.keys()].filter((s) => s !== removed);
  const idx = new Map(states.map((s, i) => [s, i]));
  const n = states.length;
  const a = states.map((_, i) => states.map((_, k) => (i === k ? 1 : 0)));
  const b = new Array<number>(n).fill(0);
  states.forEach((s, i) => {
    for (const [to, p] of m.get(s)!) {
      if (to === CONV) b[i]! += p;
      else if (idx.has(to)) a[i]![idx.get(to)!]! -= p;
    }
  });
  const x = solve(a, b);
  return x[idx.get(START)!] ?? 0;
}

function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r;
    }
    [a[c], a[p]] = [a[p]!, a[c]!];
    [b[c], b[p]] = [b[p]!, b[c]!];
    if (Math.abs(a[c]![c]!) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r]![c]! / a[c]![c]!;
      for (let k = c; k < n; k++) a[r]![k]! -= f * a[c]![k]!;
      b[r]! -= f * b[c]!;
    }
  }
  return b.map((v, i) => (Math.abs(a[i]![i]!) < 1e-12 ? 0 : v / a[i]![i]!));
}

/** Removal effect per channel: share of conversion chance lost. */
export function removalEffects(js: Journey[]): Credit {
  const m = transitions(js);
  const base = conversionProbability(m);
  const out: Credit = {};
  const channels = new Set(js.flatMap((j) => j.path));
  for (const ch of channels) {
    out[ch] = base === 0 ? 0 : 1 - conversionProbability(m, ch) / base;
  }
  return out;
}

/** Credit = removal effect, normalised to the total conversion value. */
export function markov(js: Journey[]): Credit {
  const total = js.reduce((s, j) => s + (j.converted ? valueOf(j) : 0), 0);
  const re = removalEffects(js);
  const c: Credit = {};
  for (const [k, v] of Object.entries(re)) addCredit(c, k, v);
  return scaleTo(c, total);
}

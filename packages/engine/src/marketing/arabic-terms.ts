import type { Op } from "./arabic-compare";

/** One protected term that is not matched one for one. `attached` means
 * only an attached particle (wa, ba, la, fa, ka or the article) differs;
 * anything else is `changed`. */
export type TermDifference = {
  term: string;
  side: "script" | "transcript";
  index: number;
  kind: "changed" | "attached";
};

type Side = TermDifference["side"];
type Index = {
  at: (Op | undefined)[]; // the op that uses word i of this side
  before: Op[][]; // ops adding a word to the OTHER side, at boundary i
};

const PREFIX = new RegExp("^(?:[\\u0648\\u0641])?(?:[\\u0628\\u0644\\u0643])" +
  "?(?:\\u0627\\u0644)?$|^\\u0644\\u0644$");

/** The start of every place `term` appears in `words`, whole words. */
export function marketingTermSpans(words: string[], term: string[]) {
  try {
    return spans(words, term);
  } catch {
    return [];
  }
}

function spans(words: string[], term: string[]): number[] {
  const out: number[] = [];
  if (!Array.isArray(words) || !Array.isArray(term)) return out;
  for (let i = 0; i + term.length <= words.length; i++) {
    let k = 0;
    while (k < term.length && words[i + k] === term[k]) k++;
    if (k === term.length) out.push(i);
  }
  return out;
}

function index(ops: Op[], side: Side, size: number): Index {
  const at: (Op | undefined)[] = new Array(size);
  const before: Op[][] = Array.from({ length: size + 1 }, () => []);
  for (const o of ops) {
    const mine = side === "script" ? o.t !== "ins" : o.t !== "del";
    if (mine) at[side === "script" ? o.si : o.ti] = o;
    else before[side === "script" ? o.si : o.ti]!.push(o);
  }
  return { at, before };
}

/** Whether the word beside the term (at `pos`) was added or removed. */
function beside(ix: Index, side: Side, pos: number): boolean {
  const o = ix.at[pos];
  return o !== undefined && o.t === (side === "script" ? "del" : "ins");
}

/** Whether two words differ only by an attached particle. */
function attachedOnly(x: string, y: string): boolean {
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return long.endsWith(short) && long !== short
    && PREFIX.test(long.slice(0, long.length - short.length));
}

function judge(ix: Index, side: Side, words: string[], other: string[],
  at: number, len: number): TermDifference["kind"] | null {
  const inside = ix.at.slice(at, at + len);
  const bad = inside.filter((o) => o && o.t !== "match");
  let adds = 0;
  for (let b = at; b <= at + len; b++) adds += ix.before[b]!.length;
  const next = beside(ix, side, at - 1) || beside(ix, side, at + len);
  if (bad.length === 0 && adds === 0 && !next) return null;
  const one = bad[0];
  if (bad.length === 1 && adds === 0 && !next && one && one.t === "sub"
    && one === inside[0]) {
    const [a, b] = [words[side === "script" ? one.si : one.ti]!,
      other[side === "script" ? one.ti : one.si]!];
    if (attachedOnly(a, b)) return "attached";
  }
  return "changed";
}

/** The protected terms whose words are not matched one for one, on
 * either side; a word added or removed beside a term counts. */
export function marketingTermDifferences(a: string[], b: string[],
  ops: Op[], terms: string[][]): TermDifference[] {
  try {
    return differences(a, b, ops, terms);
  } catch {
    return [];
  }
}

function differences(a: string[], b: string[], ops: Op[],
  terms: string[][]): TermDifference[] {
  const found: TermDifference[] = [];
  const ixs = { script: index(ops, "script", a.length),
    transcript: index(ops, "transcript", b.length) };
  const seen = new Set<string>();
  for (const term of terms) {
    const key = term.join(" ");
    if (seen.has(key)) continue;
    seen.add(key);
    for (const [side, words, other] of [["script", a, b],
      ["transcript", b, a]] as const) {
      for (const at of spans(words, term)) {
        const kind = judge(ixs[side], side, words, other, at, term.length);
        if (kind) found.push({ term: key, side, index: at, kind });
      }
    }
  }
  return found;
}

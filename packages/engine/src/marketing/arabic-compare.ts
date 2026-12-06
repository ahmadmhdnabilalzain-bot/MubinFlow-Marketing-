import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { MARKETING_ARABIC_NEVER_DIFFER } from "./arabic-words";
import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingTermDifferences } from "./arabic-terms";
import type { TermDifference } from "./arabic-terms";

/** Why a comparison was refused. */
export const MARKETING_ARABIC_COMPARE_CODES = [
  "invalid-input", "empty-script", "empty-transcript", "bad-thresholds",
  "bad-protected-term", "bad-never-differ", "too-long",
] as const;
export type MarketingArabicCompareCode =
  (typeof MARKETING_ARABIC_COMPARE_CODES)[number];
type Refused = MarketingRefusal<MarketingArabicCompareCode>;

const MAX_TEXT = 200_000;
const MAX_WORDS = 2000;
const MIN_LETTERS = 4;

/** One step of the word alignment. `si` and `ti` are word positions. */
export type Op = { t: "match" | "sub" | "del" | "ins"; si: number;
  ti: number };

/** Align two word lists by edit distance; ties prefer a match or a
 * substitution, then a missing word, then an added word. */
export function marketingAlignWords(a: string[], b: string[]): Op[] {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length > MAX_WORDS
    || b.length > MAX_WORDS) return [];
  const d = Array.from({ length: a.length + 1 }, () =>
    new Uint16Array(b.length + 1));
  for (let i = 0; i <= a.length; i++) d[i]![0] = i;
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        d[i - 1]![j]! + 1, d[i]![j - 1]! + 1);
    }
  }
  const ops: Op[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    if (i > 0 && j > 0 && d[i]![j] === d[i - 1]![j - 1]! + (same ? 0 : 1)) {
      ops.push({ t: same ? "match" : "sub", si: i - 1, ti: j - 1 });
      i--; j--;
    } else if (i > 0 && d[i]![j] === d[i - 1]![j]! + 1) {
      ops.push({ t: "del", si: i - 1, ti: j });
      i--;
    } else {
      ops.push({ t: "ins", si: i, ti: j - 1 });
      j--;
    }
  }
  return ops.reverse();
}

const letters = (w: string) => [...w].filter((c) => /\p{L}/u.test(c)).length;

/** Whether two words differ by one letter: an insert, a delete, a swap
 * for another letter, or two neighbouring letters exchanged. */
function oneLetter(x: string, y: string): boolean {
  if (Math.abs(x.length - y.length) > 1) return false;
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  const [rx, ry] = [x.slice(i), y.slice(i)];
  if (rx.length === ry.length) {
    return rx.slice(1) === ry.slice(1)
      || (rx.length > 1 && rx[0] === ry[1] && rx[1] === ry[0]
        && rx.slice(2) === ry.slice(2));
  }
  return rx.length > ry.length ? rx.slice(1) === ry : ry.slice(1) === rx;
}

const SPECIAL = new RegExp("^(?:[%\u2030\u2212]|\\p{Sc})$", "u");
const split = (s: string) => marketingArabicNormalise(s)
  .split(" ").filter((w) => w !== "");

function neverSet(list: readonly string[]): Set<string> | null {
  const out = new Set<string>();
  for (const entry of list) {
    const ws = split(entry);
    if (ws.length === 0) return null;
    ws.forEach((w) => out.add(w));
  }
  return out;
}

const Input = z.object({
  script: z.string().max(MAX_TEXT), transcript: z.string().max(MAX_TEXT),
  protectedTerms: z.array(z.string().max(300)).max(500),
  passAt: z.unknown(), failAt: z.unknown(), maxDiffer: z.unknown(),
  neverDiffer: z.array(z.string().max(100)).max(2000).optional(),
});
const Thresholds = z.object({ passAt: z.number().min(0).max(1),
  failAt: z.number().min(0).max(1), maxDiffer: z.number().int().min(0) });

/** A compared pair of texts and why it came out as it did. */
export type MarketingTranscriptComparison = {
  ok: true; result: "passed" | "failed" | "unsure";
  share: number; harmless: number; reasons: string[];
  evidence: {
    scriptWords: number; transcriptWords: number;
    missing: { index: number; word: string }[];
    added: { index: number; word: string }[];
    substituted: { index: number; script: string; transcript: string;
      transcriptIndex: number; harmless: boolean }[];
    protectedTerms: TermDifference[] };
};

type Ctx = { a: string[]; b: string[]; never: Set<string> };
const isNever = (c: Ctx, w: string) => c.never.has(w) || SPECIAL.test(w);
const hasDigit = (w: string) => /\d/.test(w);

function isHarmless(c: Ctx, x: string, y: string): boolean {
  return letters(x) >= MIN_LETTERS && letters(y) >= MIN_LETTERS
    && !hasDigit(x) && !hasDigit(y) && !isNever(c, x) && !isNever(c, y)
    && oneLetter(x, y);
}

function tokens(c: Ctx, o: Op): string[] {
  return [...(o.t !== "ins" ? [c.a[o.si]!] : []),
    ...(o.t !== "del" ? [c.b[o.ti]!] : [])];
}

/** Runs of operations that are not matches. */
function regions(ops: Op[]): Op[][] {
  const out: Op[][] = [];
  let open = false;
  for (const o of ops) {
    if (o.t === "match") { open = false; continue; }
    if (!open) out.push([]);
    open = true;
    out[out.length - 1]!.push(o);
  }
  return out;
}

type Findings = { failed: string[]; unsure: string[]; harmless: number };

function digitRegion(c: Ctx, r: Op[], f: Findings) {
  const s = r.filter((o) => o.t !== "ins").map((o) => c.a[o.si]!);
  const t = r.filter((o) => o.t !== "del").map((o) => c.b[o.ti]!);
  const [sd, td] = [s.some(hasDigit), t.some(hasDigit)];
  if ((sd && td) || s.length === 0 || t.length === 0) {
    f.failed.push("A number differs or is missing.");
  } else {
    f.unsure.push("A number is in digits on one side and words on the other.");
  }
}

function judgeOps(c: Ctx, ops: Op[]): Findings {
  const f: Findings = { failed: [], unsure: [], harmless: 0 };
  for (const r of regions(ops)) {
    if (r.some((o) => tokens(c, o).some(hasDigit))) {
      digitRegion(c, r, f);
      continue;
    }
    for (const o of r) {
      const ws = tokens(c, o);
      if (o.t === "sub" && isHarmless(c, ws[0]!, ws[1]!)) f.harmless++;
      else if (ws.some((w) => isNever(c, w))) {
        f.failed.push(`A word that must not differ differs: ${ws.join(" ")}.`);
      } else f.unsure.push("A word was changed, added or dropped.");
    }
  }
  return f;
}

function decide(f: Findings, share: number, harmless: number,
  th: z.infer<typeof Thresholds>, terms: TermDifference[]) {
  const failed = [...f.failed];
  const unsure = [...f.unsure];
  if (terms.some((t) => t.kind === "changed")) {
    failed.push("A protected term differs.");
  } else if (terms.length > 0) {
    unsure.push("A protected term differs only by an attached particle.");
  }
  if (failed.length > 0) return { result: "failed" as const, reasons: failed };
  if (share >= th.failAt) {
    return { result: "failed" as const, reasons: ["Too many words differ."] };
  }
  if (unsure.length > 0) return { result: "unsure" as const, reasons: unsure };
  if (harmless > th.maxDiffer) {
    return { result: "unsure" as const,
      reasons: ["More words differ by a letter than is allowed."] };
  }
  return share <= th.passAt ? { result: "passed" as const, reasons: [] }
    : { result: "unsure" as const,
      reasons: ["The share of words that differ is between the thresholds."] };
}

function summarise(c: Ctx, terms: string[][], th: z.infer<typeof Thresholds>):
  MarketingTranscriptComparison {
  const ops = marketingAlignWords(c.a, c.b);
  const f = judgeOps(c, ops);
  const share = f.harmless / Math.max(c.a.length, c.b.length);
  const protectedTerms = marketingTermDifferences(c.a, c.b, ops, terms);
  const { result, reasons } = decide(f, share, f.harmless, th, protectedTerms);
  const pick = (t: Op["t"]) => ops.filter((o) => o.t === t);
  return { ok: true, result, share, harmless: f.harmless, reasons,
    evidence: { scriptWords: c.a.length, transcriptWords: c.b.length,
      missing: pick("del").map((o) => ({ index: o.si, word: c.a[o.si]! })),
      added: pick("ins").map((o) => ({ index: o.ti, word: c.b[o.ti]! })),
      substituted: pick("sub").map((o) => ({ index: o.si,
        script: c.a[o.si]!, transcript: c.b[o.ti]!, transcriptIndex: o.ti,
        harmless: isHarmless(c, c.a[o.si]!, c.b[o.ti]!) })),
      protectedTerms } };
}

function compare(input: unknown): MarketingTranscriptComparison | Refused {
  const p = Input.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  const th = Thresholds.safeParse(p.data);
  if (!th.success || th.data.passAt >= th.data.failAt) {
    return marketingRefuse("bad-thresholds",
      "passAt must be below failAt (0 to 1) and maxDiffer a whole number.");
  }
  const [a, b] = [split(p.data.script), split(p.data.transcript)];
  if (a.length === 0) {
    return marketingRefuse("empty-script", "The script has no words.");
  }
  if (b.length === 0) {
    return marketingRefuse("empty-transcript", "The transcript has no words.");
  }
  if (a.length > MAX_WORDS || b.length > MAX_WORDS) {
    return marketingRefuse("too-long", "The text is too long to compare.");
  }
  const terms = p.data.protectedTerms.map(split);
  if (terms.some((t) => t.length === 0)) {
    return marketingRefuse("bad-protected-term",
      "A protected term has no words once normalised.");
  }
  const never = neverSet(p.data.neverDiffer ?? MARKETING_ARABIC_NEVER_DIFFER);
  if (!never) {
    return marketingRefuse("bad-never-differ",
      "A never-differ word has no letters once normalised.");
  }
  return summarise({ a, b, never }, terms, th.data);
}

/**
 * Compares a script with a transcript made by a recogniser that was not
 * given the script. A transcript passes only when it is the script up to
 * spelling noise. Words are normalised, then aligned by edit distance. A
 * substitution is harmless only when both words have four letters or
 * more and differ by one letter, and neither is a never-differ word (the
 * argument `neverDiffer`, default MARKETING_ARABIC_NEVER_DIFFER, plus
 * percent, per-mille, minus and currency signs). It passes only when
 * every difference is harmless, their share of the words is at or below
 * `passAt`, and their number is at most `maxDiffer`. Any other
 * difference (a different, missing or added word) is `failed` when it
 * involves a never-differ word, a number, or a protected term (also a
 * word added or dropped beside one), and `unsure` otherwise. A number in
 * digits against words is `unsure`; digits against other digits, or a
 * number on one side only, is `failed`. A protected term that differs
 * only by an attached particle (wa, ba, la, fa, ka, al) is `unsure`. The
 * share of harmless differences at or above `failAt` is `failed`.
 */
export function marketingCompareTranscript(input: unknown):
  MarketingTranscriptComparison | Refused {
  try {
    return compare(input);
  } catch {
    return marketingRefuse("invalid-input", "The input could not be read.");
  }
}

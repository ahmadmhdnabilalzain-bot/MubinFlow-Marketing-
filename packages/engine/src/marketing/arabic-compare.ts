import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_ARABIC_NEVER_DIFFER,
  marketingArabicStems,
} from "./arabic-words";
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

/** One step of the word alignment. `si` and `ti` are word positions. */
export type Op = { t: "match" | "sub" | "del" | "ins"; si: number;
  ti: number };

/** Align two word lists by edit distance; ties prefer a match or a
 * substitution, then a missing word, then an added word. */
export function marketingAlignWords(a: string[], b: string[]): Op[] {
  try {
    return align(a, b);
  } catch {
    return [];
  }
}

function align(a: string[], b: string[]): Op[] {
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

const SPECIAL = new RegExp("^(?:[%\u2030\u2212~]|\\p{Sc})$", "u");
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
  passAt: z.unknown().optional(), failAt: z.unknown(),
  maxDiffer: z.unknown().optional(),
  neverDiffer: z.array(z.string().max(100)).max(2000).optional(),
});
const Unit = z.number().min(0).max(1);
const Whole = z.number().int().min(0);

/** A compared pair of texts and why it came out as it did. */
export type MarketingTranscriptComparison = {
  ok: true; result: "passed" | "failed" | "unsure";
  share: number; reasons: string[];
  differences: MarketingArabicDifference[];
  evidence: {
    scriptWords: number; transcriptWords: number;
    missing: { index: number; word: string }[];
    added: { index: number; word: string }[];
    substituted: { index: number; script: string; transcript: string;
      transcriptIndex: number }[];
    protectedTerms: TermDifference[] };
};

/** One difference, by position and normalised word only. */
export type MarketingArabicDifference = {
  kind: "missing" | "added" | "substituted";
  scriptIndex: number | null; scriptWord: string | null;
  transcriptIndex: number | null; transcriptWord: string | null;
};

type Ctx = { a: string[]; b: string[]; never: Set<string> };
const isNever = (c: Ctx, w: string) => SPECIAL.test(w)
  || marketingArabicStems(w).some((x) => c.never.has(x));
const hasDigit = (w: string) => /\d/.test(w);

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

type Findings = { failed: string[]; unsure: string[] };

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
  const f: Findings = { failed: [], unsure: [] };
  for (const r of regions(ops)) {
    if (r.some((o) => tokens(c, o).some(hasDigit))) {
      digitRegion(c, r, f);
      continue;
    }
    for (const o of r) {
      const ws = tokens(c, o);
      if (ws.some((w) => isNever(c, w))) {
        f.failed.push(`A word that must not differ differs: ${ws.join(" ")}.`);
      } else f.unsure.push("A word was changed, added or dropped.");
    }
  }
  return f;
}

function decide(f: Findings, share: number, failAt: number,
  terms: TermDifference[]) {
  const failed = [...f.failed];
  const unsure = [...f.unsure];
  if (terms.some((t) => t.kind === "changed")) {
    failed.push("A protected term differs.");
  } else if (terms.length > 0) {
    unsure.push("A protected term differs only by an attached particle.");
  }
  if (share >= failAt) failed.push("Too many words differ.");
  if (failed.length > 0) return { result: "failed" as const, reasons: failed };
  if (unsure.length > 0) return { result: "unsure" as const, reasons: unsure };
  return { result: "passed" as const, reasons: [] as string[] };
}

function describe(c: Ctx, o: Op): MarketingArabicDifference {
  const [sw, tw] = [o.t !== "ins" ? c.a[o.si]! : null,
    o.t !== "del" ? c.b[o.ti]! : null];
  return { kind: o.t === "del" ? "missing" : o.t === "ins" ? "added"
    : "substituted", scriptIndex: sw === null ? null : o.si, scriptWord: sw,
  transcriptIndex: tw === null ? null : o.ti, transcriptWord: tw };
}

function summarise(c: Ctx, terms: string[][], failAt: number):
  MarketingTranscriptComparison {
  const ops = marketingAlignWords(c.a, c.b);
  const f = judgeOps(c, ops);
  const diff = ops.filter((o) => o.t !== "match");
  const share = diff.length / Math.max(c.a.length, c.b.length);
  const protectedTerms = marketingTermDifferences(c.a, c.b, ops, terms);
  const { result, reasons } = decide(f, share, failAt, protectedTerms);
  const pick = (t: Op["t"]) => ops.filter((o) => o.t === t);
  return { ok: true, result, share, reasons,
    differences: diff.map((o) => describe(c, o)),
    evidence: { scriptWords: c.a.length, transcriptWords: c.b.length,
      missing: pick("del").map((o) => ({ index: o.si, word: c.a[o.si]! })),
      added: pick("ins").map((o) => ({ index: o.ti, word: c.b[o.ti]! })),
      substituted: pick("sub").map((o) => ({ index: o.si,
        script: c.a[o.si]!, transcript: c.b[o.ti]!, transcriptIndex: o.ti })),
      protectedTerms } };
}

function compare(input: unknown): MarketingTranscriptComparison | Refused {
  const p = Input.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  const failAt = Unit.safeParse(p.data.failAt);
  const passAt = p.data.passAt === undefined ? null
    : Unit.safeParse(p.data.passAt);
  const cap = p.data.maxDiffer === undefined ? null
    : Whole.safeParse(p.data.maxDiffer);
  if (!failAt.success || (passAt && !passAt.success)
    || (passAt && passAt.success && passAt.data >= failAt.data)
    || (cap && !cap.success)) {
    return marketingRefuse("bad-thresholds",
      "failAt must be from 0 to 1, above passAt if that is given.");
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
  const never = neverSet([...MARKETING_ARABIC_NEVER_DIFFER,
    ...(p.data.neverDiffer ?? [])]);
  if (!never) {
    return marketingRefuse("bad-never-differ",
      "A never-differ word has no letters once normalised.");
  }
  return summarise({ a, b, never }, terms, failAt.data);
}

/**
 * Compares a script with a transcript made by a recogniser that was not
 * given the script. Words are normalised and aligned by edit distance.
 * It passes only when the transcript is word for word the script after
 * normalising. Any difference is `unsure`, or `failed` when it involves
 * a never-differ word (the default list plus the caller's `neverDiffer`,
 * which can only add; attached wa, fa, ba, la, ka and the article are
 * stripped first; percent, minus, range and currency signs count), a
 * number or sign (digits against digits, or a number on one side only),
 * a protected term (also a word added or dropped beside one), or when the
 * share of differing words reaches `failAt`. A number in digits against
 * words is `unsure`; a protected term that differs only by an attached
 * particle is `unsure`. `passAt` and `maxDiffer` are not read (a given
 * `passAt` must still be below `failAt`). The answer lists every
 * difference by position and normalised word.
 */
export function marketingCompareTranscript(input: unknown):
  MarketingTranscriptComparison | Refused {
  try {
    return compare(input);
  } catch {
    return marketingRefuse("invalid-input", "The input could not be read.");
  }
}

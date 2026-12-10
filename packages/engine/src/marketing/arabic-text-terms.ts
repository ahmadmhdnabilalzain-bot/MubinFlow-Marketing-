import { marketingArabicNormalise } from "./arabic-normalise";
import {
  MARKETING_ARABIC_NEVER_DIFFER, marketingArabicStems,
} from "./arabic-words";
import { marketingAlignWords } from "./arabic-compare";
import type { Op } from "./arabic-compare";
import { marketingTermDifferences } from "./arabic-terms";
import { marketingCopyFault } from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";

type Token = { norm: string; start: number; end: number };
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const MAX_WORDS = 2000;

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(WORD)) {
    const norm = marketingArabicNormalise(m[0]);
    if (norm) out.push({ norm, start: m.index!,
      end: m.index! + m[0].length });
  }
  return out;
}

const held = (extra: readonly string[]) => new Set(
  [...MARKETING_ARABIC_NEVER_DIFFER, ...extra]
    .map((w) => marketingArabicNormalise(w)).filter(Boolean));

/** Where the copy has a change the approved text does not allow, on
 * the speech checks' own word alignment: a protected term changed or
 * dropped, a figure changed, added or dropped, a held word (negation,
 * number word, day) changed. Other changes of wording are allowed:
 * written copy is edited after approval, and the change of wording is
 * for the editor. Needs `approved`, the signed-off text. Each fault
 * is placed in the copy; a word missing from the copy is placed where
 * it should have stood. Returns [] when either text is over 2000
 * words. */
export function marketingTextAgainstApproved(copy: string,
  approved: string, terms: readonly string[],
  neverDiffer: readonly string[] = []): MarketingCopyFault[] {
  const a = tokens(approved);
  const b = tokens(copy);
  if (a.length > MAX_WORDS || b.length > MAX_WORDS) return [];
  const aw = a.map((t) => t.norm);
  const bw = b.map((t) => t.norm);
  const ops = marketingAlignWords(aw, bw);
  const out: MarketingCopyFault[] = [];
  const termWords = terms.map((t) => tokens(t).map((x) => x.norm))
    .filter((t) => t.length > 0);
  for (const d of marketingTermDifferences(aw, bw, ops, termWords)) {
    const at = place(b, d.side === "transcript" ? d.index
      : ops.find((o) => o.t !== "ins" && o.si === d.index)?.ti ?? 0);
    out.push(marketingCopyFault(copy, d.kind === "attached"
      ? "term-particle" : "term-changed",
    d.kind === "attached" ? "advice" : "fault", at[0], at[1],
    `the protected term "${d.term}" ${d.kind === "attached"
      ? "has a different attached particle than in the approved text"
      : "is not as it is in the approved text"}`));
  }
  return out.concat(others(copy, { aw, bw, b, ops }, held(neverDiffer)));
}

const place = (b: Token[], i: number): [number, number] => {
  const t = b[Math.min(i, b.length - 1)];
  return t ? [t.start, t.end] : [0, 0];
};

const hasDigit = (w: string) => /\d/.test(w);

function others(copy: string, c: { aw: string[]; bw: string[];
  b: Token[]; ops: Op[] }, never: Set<string>): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  const isHeld = (w: string) => marketingArabicStems(w)
    .some((x) => never.has(x));
  for (const o of c.ops) {
    if (o.t === "match") continue;
    const was = o.t !== "ins" ? c.aw[o.si]! : null;
    const now = o.t !== "del" ? c.bw[o.ti]! : null;
    const [s, e] = place(c.b, o.ti);
    const at = o.t === "del" ? [s, s] : [s, e];
    const figure = [was, now].some((w) => w !== null && hasDigit(w));
    const heldWord = [was, now].some((w) => w !== null && isHeld(w));
    if (!figure && !heldWord) continue;
    const verb = o.t === "del" ? "is missing from the copy"
      : o.t === "ins" ? "is added in the copy"
      : `is "${now}" in the copy`;
    out.push(marketingCopyFault(copy, figure ? "figure-changed"
      : "held-word-changed", "fault", at[0]!, at[1]!,
    `"${was ?? now}" ${o.t === "sub" ? `in the approved text ${verb}`
      : verb}; ${figure ? "figures" : "negations, numbers and days"} `
    + "must not differ from the approved text"));
  }
  return out;
}

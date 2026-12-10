import { marketingArabicNormalise } from "./arabic-normalise";
import {
  MARKETING_ARABIC_NEVER_DIFFER, marketingArabicStems,
} from "./arabic-words";
import { marketingCopyFault } from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";

type Token = { raw: string; norm: string; start: number; end: number };
const WORD = /[\p{L}\p{M}\p{N}]+/gu;

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(WORD)) {
    const norm = marketingArabicNormalise(m[0]);
    if (norm) out.push({ raw: m[0], norm, start: m.index!,
      end: m.index! + m[0].length });
  }
  return out;
}

/** Words the pack holds as absolute claims: a promise that needs its
 * proof on file before it is sent. A subset of the held never-differ
 * list; the test checks each is in it. */
export const MARKETING_COPY_CLAIM_WORDS: readonly string[] = [
  "مجانا", "مجاني", "مجانية", "مجانيا", "مضمون", "مضمونة", "ضمان",
  "بلاش", "free", "guaranteed",
];
const CLAIMS = new Set(MARKETING_COPY_CLAIM_WORDS.map(
  (w) => marketingArabicNormalise(w)));
const HELD = new Set(MARKETING_ARABIC_NEVER_DIFFER.map(
  (w) => marketingArabicNormalise(w)));

/** Whether a word of the text is the term's word, with or without an
 * attached particle (wa, fa, ba, la, ka, the article). */
const same = (tok: Token, word: string, first: boolean) =>
  tok.norm === word || (first && marketingArabicStems(tok.norm)
    .includes(word));

/** Where a protected term is written differently from the list: an
 * unmarked variant such as ta marbuta for ha, or hamza dropped. A term
 * that is absent is not a fault; one spelled as listed is fine, with
 * or without an attached particle. */
export function marketingArabicTermSpelling(text: string,
  terms: readonly string[]): MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  const toks = tokens(text);
  for (const term of new Set(terms)) {
    const raws = term.trim().split(/\s+/).filter(Boolean);
    const words = raws.map((r) => marketingArabicNormalise(r));
    if (raws.length === 0 || words.some((w) => !w)) continue;
    for (let i = 0; i + words.length <= toks.length; i++) {
      const span = toks.slice(i, i + words.length);
      if (!span.every((t, k) => same(t, words[k]!, k === 0))) continue;
      const exact = span.every((t, k) => k === 0
        ? t.raw.endsWith(raws[0]!) : t.raw === raws[k]);
      if (exact) continue;
      const [a, b] = [span[0]!.start, span.at(-1)!.end];
      const bare = span[0]!.norm === words[0];
      out.push(marketingCopyFault(text, "term-spelling", "fault", a, b,
        `"${text.slice(a, b)}" is on the term list as "${term}"`,
        bare ? term : undefined));
    }
  }
  return out;
}

/** Absolute-claim words in the copy, as advice: the proof must be on
 * file. The check says nothing about whether a claim is allowed. */
export function marketingArabicClaims(text: string):
MarketingCopyFault[] {
  const claim = (t: Token) => marketingArabicStems(t.norm)
    .some((w) => CLAIMS.has(w) && HELD.has(w));
  return tokens(text).filter(claim).map((t) => marketingCopyFault(
    text, "claim", "advice", t.start, t.end,
    `"${t.raw}" is an absolute claim; keep its proof on file before `
    + "the piece is sent"));
}

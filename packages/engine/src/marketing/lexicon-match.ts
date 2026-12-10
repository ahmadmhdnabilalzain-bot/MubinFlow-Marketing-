import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingArabicStems } from "./arabic-words";

type Token = { norm: string; start: number; end: number };
const WORD = /[\p{L}\p{M}\p{N}]+/gu;

/** One place a phrase appears in a text (UTF-16 offsets). */
export type LexiconSpan = { start: number; end: number; text: string };

function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(WORD)) {
    const norm = marketingArabicNormalise(m[0]);
    if (norm) out.push({ norm, start: m.index!, end: m.index! + m[0].length });
  }
  return out;
}

/** Every place `phrase` appears in `text`, whole words, compared after
 * the pack's normalisation (so hamza, ta marbuta and vowel marks do not
 * hide a hit). The first word may carry an attached particle (wa, fa,
 * ba, la, ka or the article). Not text, or an empty phrase, gives none. */
export function lexiconFind(text: unknown, phrase: unknown): LexiconSpan[] {
  if (typeof text !== "string" || typeof phrase !== "string") return [];
  const words = tokens(phrase).map((t) => t.norm);
  if (words.length === 0) return [];
  const toks = tokens(text);
  const out: LexiconSpan[] = [];
  for (let i = 0; i + words.length <= toks.length; i++) {
    const ok = words.every((w, k) => k === 0
      ? marketingArabicStems(toks[i]!.norm).includes(w)
      : toks[i + k]!.norm === w);
    if (!ok) continue;
    const [start, end] = [toks[i]!.start, toks[i + words.length - 1]!.end];
    out.push({ start, end, text: text.slice(start, end) });
  }
  return out;
}

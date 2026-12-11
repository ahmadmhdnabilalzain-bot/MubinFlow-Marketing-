// A taste-lint entry: one tell or cliche, with its reason and its fix.
// The entries come from the taste pack (skills/taste: slop-english.md,
// slop-arabic.md, gulf-cliches.md, read 2026-12-10). The Arabic ones
// are our own practice; the pack says they need the attested-usage
// check by the blind reader before they bind.

/** What kind of entry: a writing tell or a Gulf cliche. */
export type MarketingTasteKind = "tell" | "cliche";

/** One entry. `strong` counts alone; `weak` counts only when several
 * entries are found together (the pack: "several together, or one with
 * no reason"). `seasons` lists seasons in which the entry is no fault. */
export type MarketingTasteEntry = {
  id: string;
  lang: "en" | "ar";
  kind: MarketingTasteKind;
  weight: "strong" | "weak";
  re: RegExp;
  reason: string;
  fix: string;
  seasons?: readonly string[];
};

type Extra = { weight?: "strong" | "weak"; kind?: MarketingTasteKind;
  seasons?: readonly string[] };

/** Builds an English entry; `source` is a regular expression. */
export function tasteEn(id: string, source: string, reason: string,
  fix: string, extra: Extra = {}): MarketingTasteEntry {
  return { id, lang: "en", kind: extra.kind ?? "tell",
    weight: extra.weight ?? "strong", re: new RegExp(source, "giu"),
    reason, fix, ...(extra.seasons ? { seasons: extra.seasons } : {}) };
}

/** Marks and tatweel a writer may put inside an Arabic word. */
const MARKS = "[\\u064B-\\u065F\\u0670\\u0640]*";
const LEAD = "(?<![\\p{L}\\p{M}])";
const TAIL = "(?![\\p{L}\\p{M}])";

/** A phrase as a pattern that ignores vowel marks and tatweel and
 * lets a space be any run of white space. */
export function tasteArabicPattern(phrase: string): string {
  const body = [...phrase.trim()].map((c) =>
    /\s/u.test(c) ? "\\s+" : c + MARKS).join("");
  return LEAD + body + TAIL;
}

/** Builds an Arabic entry from a plain phrase. */
export function tasteAr(id: string, phrase: string, reason: string,
  fix: string, extra: Extra = {}): MarketingTasteEntry {
  return { id, lang: "ar", kind: extra.kind ?? "tell",
    weight: extra.weight ?? "strong",
    re: new RegExp(tasteArabicPattern(phrase), "gu"),
    reason, fix, ...(extra.seasons ? { seasons: extra.seasons } : {}) };
}

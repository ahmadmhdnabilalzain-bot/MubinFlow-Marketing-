// Two house rules the dictionaries cannot give (LEDGER 4me, vetted on
// lab/w-arabic/vet): Latin punctuation inside Arabic text, and Gulf or
// other spoken-Arabic words in text that must be Modern Standard
// Arabic. Plain lists and patterns, run on this machine.
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";

const AR = "[\\u0621-\\u064A]";
const PUNCT: [RegExp, string, (m: string) => string][] = [
  [/(?<!\d)(,)(?=\s|$)/gu, "Latin comma in Arabic text", () => "،"],
  [/(;)(?=\s|$)/gu, "Latin semicolon in Arabic text", () => "؛"],
  [/(\?)(?=\s|$)/gu, "Latin question mark in Arabic text", () => "؟"],
  [new RegExp(`"(?=[^"]*${AR})[^"]*"`, "gu"), "straight quotes round "
    + "Arabic: use « »", (m) => `«${m.slice(1, -1)}»`],
];

/** Words of the spoken Arabic of the Gulf and neighbours, none of
 * which is a Modern Standard Arabic word. Ambiguous words (راح، مرة،
 * زين، ابي، حق، كذا) are left out: a word list that cries wolf is dropped. */
export const MARKETING_ARABIC_SPOKEN: readonly string[] = [
  "شو", "وش", "ايش", "إيش", "شنو", "شلون", "شلونك", "الحين", "هالحين",
  "دحين", "ابغى", "أبغى", "ابغي", "أبغي", "تبي", "يبي", "نبي", "ابا",
  "مب", "مو", "ماكو", "شوي", "وين", "ليش", "جذي", "هيك", "هلأ",
  "هسا", "دلوقتي", "ازاي", "إزاي", "عشان", "علشان", "بدي", "بدك", "كتير",
  "ياخذ", "تسوي", "اسوي", "أسوي", "يسوي", "نسوي", "اشوف",
  "أشوف", "تشوف", "نشوف", "يشوف"];

const NORM = (w: string) => w.replace(/[\u064B-\u0652\u0640]/g, "");

/** The text with each «quoted screen label» blanked: a provider's own
 * words are not ours to correct. */
const unquoted = (t: string) => t.replace(/«[^»]*»/gu,
  (q) => "_".repeat(q.length));

/** `variety` is the Arabic the client asked for (LEDGER 4rh): only an
 * asked-for dialect lets spoken words stand; the punctuation rules
 * hold for every variety. */
export function marketingArabicRules(
  lines: readonly MarketingArabicLine[],
  variety: "msa" | "gulf" = "msa",
): MarketingArabicFinding[] {
  const out: MarketingArabicFinding[] = [];
  const spoken = new Set(MARKETING_ARABIC_SPOKEN.map(NORM));
  for (const l of lines) {
    const text = unquoted(l.ar);
    const arabic = new RegExp(AR, "u").test(text);
    for (const [re, message, fix] of arabic ? PUNCT : []) {
      for (const m of text.matchAll(re)) {
        const at = m[1] ?? m[0];
        out.push({ source: "engine", line: l.id, excerpt: at, message,
          fix: fix(m[0].length === 1 ? m[0] : at) });
      }
    }
    for (const w of variety === "gulf" ? [] : text.split(/[\s.،؛؟!:«»"()]+/u)) {
      const k = NORM(w);
      if (spoken.has(k) || spoken.has(k.replace(/^[وف]/, ""))) {
        out.push({ source: "engine", line: l.id, excerpt: w,
          message: "a spoken-Arabic word, not Modern Standard Arabic" });
      }
    }
  }
  return out;
}

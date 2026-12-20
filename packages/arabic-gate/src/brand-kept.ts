// The kept-brand rule (LEDGER 4pu): a brand is not translated. When a
// client's Arabic name is its Latin brand name kept as written
// (`names.arKept`), Arabic copy holds the brand in Latin letters and
// holds no Arabic-script spelling of it.
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";

/** `name`: the brand as written. `spellings`: Arabic-script spellings
 * of it that are known (a writer's or the sheet's), none allowed. */
export type MarketingKeptBrand = {
  name: string;
  spellings?: readonly string[];
};

// How each Latin letter may be written in Arabic letters: a vowel (or
// a glide after a vowel) may be a long vowel letter or nothing.
const VOWEL = "[\\u0627\\u0622\\u0623\\u0625\\u0648\\u064A\\u0649]*";
const DIGRAPH: Record<string, string> = { ch: "(?:\u062A\u0634|\u0634)",
  sh: "\u0634", th: "[\u062B\u0630\u062A]", kh: "\u062E",
  ph: "\u0641", gh: "[\u063A\u062C]", ck: "\u0643" };
const LETTER: Record<string, string> = { b: "[\u0628\u067E]",
  c: "[\u0643\u0633\u0642]", d: "\u062F", f: "\u0641",
  g: "[\u062C\u063A\u0642\u06AF]", h: "\u0647", j: "\u062C",
  k: "\u0643", l: "\u0644", m: "\u0645", n: "\u0646",
  p: "[\u0628\u067E]", q: "\u0642", r: "\u0631", s: "[\u0633\u0635]",
  t: "[\u062A\u0637]", v: "[\u0641\u06A4]", x: "\u0643\u0633",
  z: "[\u0632\u0630\u0638]", w: "\u0648", y: "\u064A" };
const GAP = "[\\s\\u200C\\u200D\\-]*";

/** The Latin brand's words: split at spaces, hyphens and camel case. */
const wordsOf = (name: string): string[] => name.split(/\s+-\s+/)[0]!
  .replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s\-_]+/)
  .map((w) => w.toLowerCase().replace(/[^a-z]/g, "")).filter(Boolean);

function wordPattern(w: string): string {
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const two = w.slice(i, i + 2);
    const prevVowel = i > 0 && "aeiou".includes(w[i - 1]!);
    if (DIGRAPH[two]) { out += DIGRAPH[two]; i++; }
    else if ("aeiou".includes(w[i]!)) out += VOWEL;
    else if ("wy".includes(w[i]!) && (prevVowel || i === w.length - 1)) {
      out += VOWEL;
    } else out += LETTER[w[i]!] ?? "";
  }
  return out;
}

/** A pattern for the brand as it would be spelt in Arabic letters
 * (all the brand's words, in order, so a plain Arabic word that sounds
 * like one of them is not caught). Null
 * for a name with no Latin letters. */
export function marketingBrandTransliteration(name: string): RegExp | null {
  const ws = wordsOf(name).map(wordPattern).filter((p) => p !== "");
  if (ws.length === 0) return null;
  const letter = "[\\u0621-\\u064A]";
  const prefix = "(?:\u0627\u0644|[\u0648\u0628\u0644\u0641\u0643])?";
  return new RegExp(`(?<!${letter})${prefix}${ws.join(GAP)}(?!${letter})`,
    "u");
}

const MARKS = /[\u064B-\u0652\u0640]/g;
const plain = (s: string) => s.replace(MARKS, "");
const has = (text: string, name: string) =>
  text.toLowerCase().includes(name.toLowerCase());

/** Faults of a line against a kept brand: an Arabic-script spelling of
 * the brand, and an Arabic line whose English source names the brand
 * while the Arabic does not hold it as written. */
export function marketingKeptBrandFaults(
  lines: readonly MarketingArabicLine[], brand: MarketingKeptBrand,
): MarketingArabicFinding[] {
  const out: MarketingArabicFinding[] = [];
  const bad = (brand.spellings ?? []).map(plain).filter((s) => s !== "");
  for (const l of lines) {
    const text = plain(l.ar);
    for (const s of bad.filter((b) => text.includes(b))) {
      out.push({ source: "engine", line: l.id, excerpt: s,
        message: `"${brand.name}" is a brand kept in Latin letters; an `
          + "Arabic-script spelling of it is a transliteration",
        fix: brand.name });
    }
    const sound = marketingBrandTransliteration(brand.name);
    const m = sound?.exec(text);
    if (m && !bad.some((b) => m[0].includes(b))) {
      out.push({ source: "engine", line: l.id, excerpt: m[0].trim(),
        message: `"${brand.name}" is a brand kept in Latin letters; `
          + "this Arabic spelling of it is a transliteration",
        fix: brand.name });
    }
    if (l.en !== undefined && has(l.en, brand.name)
      && !has(l.ar, brand.name)) {
      out.push({ source: "engine", line: l.id, excerpt: brand.name,
        message: `the English names "${brand.name}"; the Arabic must `
          + "hold the brand as written, not translated or transliterated" });
    }
  }
  return out;
}

/**
 * Comparable text. KNOWN LIMIT: for comparison, the following letters
 * are unified, so words that differ only by them compare EQUAL: alif
 * with hamza above or below, alif madda and alif wasla all become bare
 * alif (so أن and إن, and أحمد and احمد, compare equal); alif maqsura
 * and the Persian ya become ya (so على and علي, إلى and إلي, compare
 * equal); ta marbuta and the Persian ha forms become ha (so مدرسة and
 * مدرسه compare equal); the Persian kaf becomes the Arabic kaf; and all
 * vowel marks and the tatweel are removed (so an unvowelled word
 * compares equal to its vowelled form). These stay unified on purpose,
 * because a recogniser does not write them reliably; a real spelling
 * error of these kinds is for the Arabic editor to find, not for this
 * comparison. Hamza on waw and on ya are NOT unified.
 */

const ARABIC_BLOCKS = new RegExp("[\\u0600-\\u06FF\\u0750-\\u077F" +
  "\\u0870-\\u089F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF" +
  "\\u{10EC0}-\\u{10EFF}\\u{1EE00}-\\u{1EEFF}]", "u");

/** True when the text holds any character of the Arabic blocks (U+0600
 * to 06FF, 0750 to 077F, 0870 to 089F, 08A0 to 08FF, FB50 to FDFF,
 * FE70 to FEFF, 10EC0 to 10EFF, 1EE00 to 1EEFF), as written or after
 * NFKC (so a compatibility form counts): letters, but also digits, the
 * percent and rial signs, marks and the tatweel, since a piece with
 * only these still shows Arabic. Anything that is not text is false. */
export function marketingCarriesArabic(text: unknown): boolean {
  return typeof text === "string" && (ARABIC_BLOCKS.test(text)
    || ARABIC_BLOCKS.test(text.normalize("NFKC")));
}

const re = (source: string, flags = "g") => new RegExp(source, flags);
const INVISIBLE = re("[\\u00AD\\u061C\\u200B-\\u200F\\u202A-\\u202E" +
  "\\u2060-\\u2069\\uFEFF]");
const MARKS = re("[\\u0610-\\u061A\\u064B-\\u065F\\u0670" +
  "\\u06D6-\\u06DC\\u06DF-\\u06E4\\u06E7\\u06E8\\u06EA-\\u06ED" +
  "\\u08D3-\\u08E1\\u08E3-\\u08FF\\u0640]");
const INDIC_DIGITS = re("[\\u0660-\\u0669\\u06F0-\\u06F9]");
const ALIFS = re("[\\u0622\\u0623\\u0625\\u0671-\\u0673\\u0675]");
const YAS = re("[\\u0649\\u06CC]");
const HAS = re("[\\u0629\\u06C1\\u06BE]");
const APOSTROPHES = re("['\\u2018\\u2019\\u02BC`]");
const PERCENTS = re("[%\\u066A]");
const THOUSANDS = re("(?<=\\d)[,\\u066C\\u060C](?=\\d{3}(?!\\d))");
const DASH = "[-\\u2010-\\u2015\\u2212]";
const RANGE = re(`(?<=\\d)${DASH}(?=\\d)`);
const MINUS = re(`(?<![\\p{L}\\p{N}])${DASH}(?=\\d)`, "gu");
const HYPHEN_DIGIT = re(`(?<=\\p{L})${DASH}(?=\\d)`, "gu");
const DIGIT = (c: string) => String.fromCharCode(
  c.charCodeAt(0) - (c < "۰" ? 0x660 : 0x6F0) + 48);
const ALIF = "ا"; // bare alif
const YA = "ي"; // ya
const HA = "ه"; // ha
const KAF = "ك"; // Arabic kaf
const COMMAS = ",،٬";

function punctuation(m: string, i: number, s: string): string {
  if (m === "%" || m === "\u2030") return m;
  const between = /\d/.test(s[i - 1] ?? "") && /\d/.test(s[i + 1] ?? "");
  if (between && (m === "." || m === "٫")) return ".";
  return between && COMMAS.includes(m) ? "," : " ";
}

function oneRound(input: string): string {
  return input.normalize("NFKC").replace(INVISIBLE, "").replace(MARKS, "")
    .replace(INDIC_DIGITS, DIGIT).replace(ALIFS, ALIF).replace(YAS, YA)
    .replace(HAS, HA).replace(re("\\u06A9"), KAF)
    .replace(APOSTROPHES, "").replace(THOUSANDS, "")
    .replace(PERCENTS, " % ").replace(/‰/g, " ‰ ")
    .replace(/\p{Sc}/gu, " $& ").replace(RANGE, " ~ ")
    .replace(MINUS, " \u2212 ").replace(HYPHEN_DIGIT, " \u2212 ")
    .replace(/\p{P}/gu, punctuation)
    .replace(/\p{Cc}/gu, " ").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Text made comparable, for COMPARISON only, never for display. Steps,
 * repeated until nothing changes: (1) Unicode compatibility form, which
 * turns presentation forms and full-width letters into base letters;
 * (2) remove directional marks, zero-width characters and soft hyphens;
 * (3) remove diacritics, Quranic marks and the tatweel; (4) Arabic-Indic
 * and Persian digits to Western; (5) alif with hamza or madda, alif
 * wasla to bare alif; (6) alif maqsura and Persian ya to ya; (7) ta
 * marbuta and the Persian ha forms to ha; (8) Persian kaf to kaf; (9)
 * remove apostrophes; (10) between digits, a comma, Arabic comma or
 * point is removed only when exactly three digits follow it and no digit
 * follows those (a thousands mark), otherwise it stays; (11) percent
 * signs, per-mille signs, currency signs and a leading minus before a
 * digit (written as the minus sign U+2212) become tokens of their own;
 * (12) every other punctuation mark of either script, and control
 * characters, to a space; (13) Latin
 * letters to lower case; (14) collapse spaces and trim. Anything that is
 * not text becomes the empty string. See the known limit above.
 */
export function marketingArabicNormalise(text: unknown): string {
  if (typeof text !== "string") return "";
  let out = text;
  for (let i = 0; i < 4; i++) {
    const next = oneRound(out);
    if (next === out) break;
    out = next;
  }
  return out;
}

/** A name made comparable as an identity: trimmed, Unicode compatibility
 * form, lower case, Arabic marks removed. Not text gives "". */
export function marketingNameKey(name: unknown): string {
  if (typeof name !== "string") return "";
  return name.trim().normalize("NFKC").toLowerCase()
    .replace(INVISIBLE, "").replace(MARKS, "").trim();
}

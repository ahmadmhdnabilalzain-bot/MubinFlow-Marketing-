// Both sides of a read-back are brought to one plain form before they
// are compared: letter forms and marks of Arabic, digits of every
// script, numbers said in words, punctuation and case.
export type Lang = "en" | "ar";

const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const fold = (t: Record<string, number>) => Object.fromEntries(
  Object.entries(t).map(([k, v]) => [foldArabic(k), v]));

const EN_UNITS: Record<string, number> = { zero: 0, one: 1, two: 2,
  three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const EN_TENS: Record<string, number> = { twenty: 20, thirty: 30,
  forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const AR_UNITS = fold({ صفر: 0, واحد: 1, واحدة: 1,
  اثنان: 2, اثنين: 2, اثنتان: 2, ثلاثة: 3, ثلاث: 3, اربعة: 4, اربع: 4,
  خمسة: 5, خمس: 5, ستة: 6, ست: 6, سبعة: 7, سبع: 7, ثمانية: 8,
  ثماني: 8, تسعة: 9, تسع: 9, عشرة: 10, عشر: 10 });
const AR_TENS = fold({ عشرون: 20, عشرين: 20,
  ثلاثون: 30, ثلاثين: 30, اربعون: 40, اربعين: 40, خمسون: 50,
  خمسين: 50, ستون: 60, ستين: 60, سبعون: 70, سبعين: 70, ثمانون: 80,
  ثمانين: 80, تسعون: 90, تسعين: 90 });
const AR_HUND = fold({ مئة: 100, مائة: 100,
  مئتان: 200, مئتين: 200, ثلاثمئة: 300, اربعمئة: 400, خمسمئة: 500,
  ستمئة: 600, سبعمئة: 700, ثمانمئة: 800, تسعمئة: 900 });

/** Arabic-Indic and Persian digits to ASCII. */
export function asciiDigits(s: string): string {
  return s.replace(/[\u0660-\u0669]/g,
    (c) => String(c.charCodeAt(0) - 0x660))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x6F0));
}

/** Arabic letter forms folded: alef kinds, ya, ta marbuta, hamza seats. */
export function foldArabic(s: string): string {
  return s.replace(MARKS, "").replace(/[\u0622\u0623\u0625\u0671]/g, "ا")
    .replace(/\u0649/g, "ي").replace(/\u0629/g, "ه")
    .replace(/\u0624/g, "و").replace(/\u0626/g, "ي")
    .replace(/\u06A9/g, "ك").replace(/\u06CC/g, "ي");
}

const SPLIT = /[^\p{L}\p{N}%.]+/u;

function tokens(text: string): string[] {
  return text.split(SPLIT).map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t.length > 0);
}

/** What may still be added to a number said in words: anything at the
 * start and after "hundred", one unit after a ten, nothing else. */
type Open = "any" | "unit" | "none";

/** A word of the table only: not a name every object carries. */
const numberOf = (table: Record<string, number>, word: string) =>
  Object.hasOwn(table, word) ? table[word] : undefined;

/** The number a word adds here and what may follow it, or nothing. */
function enPart(t: string, open: Open): [number, Open] | undefined {
  const [ten, unit, ...more] = t.split("-");
  const pair = unit !== undefined && more.length === 0
    && Object.hasOwn(EN_TENS, ten!)
    && (numberOf(EN_UNITS, unit) ?? 99) < 10;
  if (open === "any") {
    if (pair) return [EN_TENS[ten!]! + EN_UNITS[unit]!, "none"];
    if (Object.hasOwn(EN_TENS, t)) return [EN_TENS[t]!, "unit"];
  }
  const n = numberOf(EN_UNITS, t);
  if (n === undefined || open === "none") return undefined;
  return open === "unit" && (n < 1 || n > 9) ? undefined : [n, "none"];
}

/** English: "twenty five" and "one hundred and five" to digits. Digits
 * said one by one stay apart. */
function joinEn(words: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    let total = 0;
    let open: Open = "any";
    let j = i;
    for (; j < words.length; j++) {
      const t = words[j]!;
      const part = enPart(t, open);
      if (part) { total += part[0]; open = part[1]; }
      else if (t === "hundred" && j > i && total > 0 && total < 100) {
        total *= 100; open = "any";
      } else if (!(t === "and" && total >= 100 && open === "any"
        && enPart(words[j + 1] ?? "", "any"))) break;
    }
    if (j === i) { out.push(words[i]!); continue; }
    out.push(String(total)); i = j - 1;
  }
  return out;
}

/** Arabic: "خمسة وعشرون", "مئة وخمسة" to digits. */
function joinAr(words: string[]): string[] {
  const value = (w: string) => numberOf(AR_UNITS, w)
    ?? numberOf(AR_TENS, w) ?? numberOf(AR_HUND, w);
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    // The first word is read whole: "واحد" (one) itself starts with
    // the letter that means "and".
    const first = value(words[i]!);
    if (first === undefined) { out.push(words[i]!); continue; }
    let total = first;
    let j = i + 1;
    for (; j < words.length; j++) {
      const w = words[j]!;
      const n = w.startsWith("و") ? value(w.slice(1)) : undefined;
      if (n === undefined) break;
      total += n;
    }
    out.push(String(total)); i = j - 1;
  }
  return out;
}

/** The words of a text in comparison form. */
export function normalise(text: string, lang: Lang): string[] {
  let s = asciiDigits(text.normalize("NFKC")).toLowerCase();
  s = s.replace(/(\d)[,\u066C](?=\d{3})/g, "$1")
    .replace(/\u066B/g, ".");
  if (lang === "ar") s = foldArabic(s);
  s = s.replace(/[\u060C\u061B\u061F\u066A]/g, " ");
  const words = tokens(s);
  return lang === "ar" ? joinAr(words) : joinEn(words);
}

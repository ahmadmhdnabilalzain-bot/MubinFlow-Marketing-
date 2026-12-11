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

/** English: "twenty five" and "one hundred and five" to digits. */
function joinEn(words: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (!(w in EN_UNITS) && !(w in EN_TENS)) { out.push(w); continue; }
    let total = 0;
    let j = i;
    let seen = false;
    for (; j < words.length; j++) {
      const t = words[j]!;
      const hyph = t.split("-");
      if (hyph.length === 2 && hyph[0]! in EN_TENS && hyph[1]! in EN_UNITS) {
        total += EN_TENS[hyph[0]!]! + EN_UNITS[hyph[1]!]!; seen = true;
      } else if (t in EN_TENS) { total += EN_TENS[t]!; seen = true; }
      else if (t in EN_UNITS) { total += EN_UNITS[t]!; seen = true; }
      else if (t === "hundred" && seen) { total *= 100; }
      else if (t === "and" && seen && words[j + 1] !== undefined
        && (words[j + 1]! in EN_UNITS || words[j + 1]! in EN_TENS)
        && total >= 100) { /* skip */ }
      else break;
    }
    out.push(String(total)); i = j - 1;
  }
  return out;
}

/** Arabic: "خمسة وعشرون", "مئة وخمسة" to digits. */
function joinAr(words: string[]): string[] {
  const num = (w: string) => {
    const b = w.startsWith("و") ? w.slice(1) : w;
    return AR_UNITS[b] ?? AR_TENS[b] ?? AR_HUND[b];
  };
  const out: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const first = words[i]!;
    if (AR_UNITS[first] === undefined && AR_TENS[first] === undefined
      && AR_HUND[first] === undefined) { out.push(first); continue; }
    let total = 0;
    let j = i;
    for (; j < words.length; j++) {
      const n = num(words[j]!);
      if (n === undefined || (j > i && !words[j]!.startsWith("و"))) break;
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

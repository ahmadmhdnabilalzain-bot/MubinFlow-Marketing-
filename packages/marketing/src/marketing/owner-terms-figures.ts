// The TypeScript copy of tools/lib/money-figures.mjs: the sums of money
// a line states (5ca). A parity test holds the two together.

const EN: Record<string, number> =
  { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const AR: Record<string, number> =
  { واحد: 1, اثنين: 2, ثلاثة: 3, أربعة: 4, خمسة: 5, ستة: 6,
  سبعة: 7, ثمانية: 8, تسعة: 9, عشرة: 10, عشرين: 20, ثلاثين: 30,
  أربعين: 40, خمسين: 50 };
const UNITS = Object.keys({ ...EN, ...AR }).join("|");
// "five thousand", "خمسة آلاف": the words as one number in digits
const THOUSANDS = new RegExp(`(?<![\\p{L}])(${UNITS})[\\s-]+`
  + "(thousand|آلاف|ألف|الاف)(?![\\p{L}])", "giu");
const HUNDREDS = new RegExp(
  `(?<![\\p{L}])(${UNITS})[\\s-]+hundred(?![\\p{L}])`, "giu");

const word = (w: string): number =>
  EN[w.toLowerCase()] ?? AR[w] ?? 0;

/** The line with its digits plain and its counted words as digits. */
export const plainNumbers = (line: string): string => line
  .replace(/[\u064B-\u0652]/g, "")
  .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
  .replace(/٬/g, ",").replace(/٫/g, ".")
  .replace(THOUSANDS, (_, w: string) => String(word(w) * 1000))
  .replace(HUNDREDS, (_, w: string) => String(word(w) * 100))
  .replace(/(?<![\p{L}])ألفين(?![\p{L}])/gu, "2000");

const NUM = "(\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?)"
  + "(\\s*(?:k(?![a-z])|grand|thousand|ألف|آلاف))?";
const CUR = "(?:aed|dhs?|dirhams?|usd|dollars?|\\$|د\\.إ|درهم[اً]*|دراهم"
  + "|دولار)";
export const SUM = new RegExp(`${CUR}\\.?\\s*${NUM}`
  + `|${NUM}\\s*(?:of\\s+)?${CUR}(?![a-z])`, "giu");
// a sum with no currency: "5k", "it comes to 5,000"
export const BARE = new RegExp("(\\d+(?:\\.\\d+)?)(\\s*(?:k|grand))"
  + "(?![\\p{L}\\d])|(?:costs?|price[ds]?(?: at| is)?|fee is|comes to"
  + "|it(?:\"s| is| will be| would be)|سعر\\S*|تكلف\\S*)\\s+(?:is\\s+)?"
  + "(?:about |around |roughly )?(\\d{1,3}(?:,\\d{3})+|[1-9]\\d{2,6})"
  + "(?![\\d,:%]|\\s*(?:pieces|posts|followers|words|am|pm))", "giu");
const ANY = new RegExp(NUM, "giu");

// (a replace callback's offset lands where a scale would: words only)
const value = (digits: string, scale?: unknown): number =>
  Number(digits.replace(/,/g, ""))
  * (typeof scale === "string" ? 1000 : 1);
const read = (m: (string | undefined)[]): number =>
  m[1] ? value(m[1], m[2])
    : m[3] ? value(m[3], m[4]) : value(m[5] ?? "0");

/** Every number a client"s own text holds. */
export const theirNumbers = (texts: readonly string[]): Set<number> =>
  new Set(texts.flatMap((t) => [...plainNumbers(t).matchAll(ANY)]
    .map((m) => value(m[1] ?? "0", m[2]))));

/** The line with the client"s own sums taken out, and whether a sum
 * that is not theirs (nor one of `ours`, a set price) is left. */
export function judgeSums(line: string, theirs: Set<number>,
  ours: readonly number[] = []): { rest: string; left: boolean } {
  let left = false;
  const rest = [SUM, BARE].reduce((l, re) =>
    l.replace(re, (...m: unknown[]) => {
    const v = read(m as (string | undefined)[]);
    if (theirs.has(v) || ours.includes(v)) return " ";
    left = true;
    return String(m[0]);
  }), plainNumbers(line));
  return { rest, left };
}

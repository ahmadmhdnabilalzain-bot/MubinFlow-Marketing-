// The sums of money a line states, digits or words, English or Arabic
// (5ca). The TypeScript copy is owner-terms-figures.ts in the marketing
// package; a parity test holds the two together.

const EN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const AR = { واحد: 1, اثنين: 2, ثلاثة: 3, أربعة: 4, خمسة: 5, ستة: 6,
  سبعة: 7, ثمانية: 8, تسعة: 9, عشرة: 10, عشرين: 20, ثلاثين: 30,
  أربعين: 40, خمسين: 50 };
const UNITS = Object.keys({ ...EN, ...AR }).join('|');
// "five thousand", "خمسة آلاف": the words as one number in digits
const THOUSANDS = new RegExp(`(?<![\\p{L}])(${UNITS})[\\s-]+`
  + '(thousand|آلاف|ألف|الاف)(?![\\p{L}])', 'giu');
const HUNDREDS = new RegExp(
  `(?<![\\p{L}])(${UNITS})[\\s-]+hundred(?![\\p{L}])`, 'giu');

const word = (w) => EN[w.toLowerCase()] ?? AR[w];

/** The line with its digits plain and its counted words as digits. */
export const plainNumbers = (line) => String(line)
  .replace(/[\u064B-\u0652]/g, '')
  .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  .replace(/٬/g, ',').replace(/٫/g, '.')
  .replace(THOUSANDS, (_, w) => String(word(w) * 1000))
  .replace(HUNDREDS, (_, w) => String(word(w) * 100))
  .replace(/(?<![\p{L}])ألفين(?![\p{L}])/gu, '2000');

const NUM = '(\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?)'
  + '(\\s*(?:k(?![a-z])|grand|thousand|ألف|آلاف))?';
const CUR = '(?:aed|dhs?|dirhams?|usd|dollars?|\\$|د\\.إ|درهم[اً]*|دراهم'
  + '|دولار)';
export const SUM = new RegExp(`${CUR}\\.?\\s*${NUM}`
  + `|${NUM}\\s*(?:of\\s+)?${CUR}(?![a-z])`, 'giu');
// a sum with no currency: "5k", "it comes to 5,000"
export const BARE = new RegExp('(\\d+(?:\\.\\d+)?)(\\s*(?:k|grand))'
  + '(?![\\p{L}\\d])|(?:costs?|price[ds]?(?: at| is)?|fee is|comes to'
  + '|yes,|correct,|نعم،'
  + '|it(?:\'s| is| will be| would be)|سعر\\S*|تكلف\\S*)\\s+(?:is\\s+)?'
  + '(?:about |around |roughly )?(\\d{1,3}(?:,\\d{3})+|[1-9]\\d{2,6})'
  + '(?![\\d,:%]|\\s*(?:pieces|posts|followers|words|am|pm|' + CUR + '))',
  'giu');
const ANY = new RegExp(NUM, 'giu');

const value = (digits, scale) =>
  // (a replace callback's offset lands where a scale would: words only)
  Number(digits.replace(/,/g, '')) * (typeof scale === 'string' ? 1000 : 1);
const read = (m) => m[1] ? value(m[1], m[2])
  : m[3] ? value(m[3], m[4]) : value(m[5] ?? '0');

/** Every number a client's own text holds. */
export const theirNumbers = (texts) => new Set(texts.flatMap((t) =>
  [...plainNumbers(t).matchAll(ANY)].map((m) => value(m[1], m[2]))));

// spend the client pays the platform itself is not our price, when the
// line calls it a suggestion and names no price of ours
const PLATFORM = new RegExp('google|meta\\b|facebook|instagram|snapchat|tiktok'
  + '|ad account|غوغل|جوجل|ميتا|فيسبوك|[إا]نستغرام|حسابكم الإعلاني', 'i');
const SUGGESTS = /suggest|recommend|[نأ]قترح|مقترح|اقتراح|ننصح/i;
const OUR_FEE = /\bour (fee|price|charge|cost)|(سعر|أتعاب|رسوم)نا/i;
// nor is what a campaign the client approved has used of their money
const SPENT = new RegExp('campaign.*(approved|used|spent)'
  + '|(approved|used|spent).*campaign'
  + '|(الحملة|حملتكم).*(وافقتم|أنفق|استخدم|صرف)'
  + '|(وافقتم|أنفق|استخدم|صرف).*(الحملة|حملتكم)', 'i');
const adSpend = (l) => !OUR_FEE.test(l)
  && (SPENT.test(l) || (PLATFORM.test(l) && SUGGESTS.test(l)));

// a mail the code builds states the client's ad money: their budget,
// what they approved, spent or sold, what a platform takes. Never our
// price or fee
const ADS = new RegExp('budget|approv|spen[dt]|purchase|sales|a day|ميزانية'
  + '|وافق|الحملة|حملتكم|أنفق|إنفاق|المشتريات|المبيعات|يوميا|صرف', 'i');
const PRICING = /\b(price|fee|charge|quote)|سعر|أتعاب|رسوم/i;
const theirAds = (l) =>
  !PRICING.test(l) && !OUR_FEE.test(l)
  && (ADS.test(l) || PLATFORM.test(l));

/** The sums a text states, as written (digits plain). */
export const statedSums = (text) => [SUM, BARE].flatMap((re) =>
  [...plainNumbers(text).matchAll(re)].map((m) => m[0].trim()));

/** The line with the client's own sums taken out, and whether a sum
 * that is not theirs (nor one of `ours`, a set price) is left. */
export function judgeSums(line, theirs, ours = [], mail = false) {
  let left = false;
  let taken = false;
  const bare = plainNumbers(line);
  const spend = adSpend(bare) || (mail && theirAds(bare));
  const rest = [SUM, BARE].reduce((l, re) => l.replace(re, (...m) => {
    const v = read(m);
    if (spend || theirs.has(v) || ours.includes(v)) {
        taken = true;
        return ' ';
      }
    left = true;
    return m[0];
  }), plainNumbers(line));
  // an untouched line is judged as it was written
  return { rest: taken ? rest : line, left };
}

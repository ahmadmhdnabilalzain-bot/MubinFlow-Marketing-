// What counts as a promise of the agency's own. A sentence is refused
// when the agency promises or guarantees a result of its own work: a
// guaranteed result, "we will double", a stated gain with no basis.
// What a client's page, a rival or a customer says is described, not
// promised; a target stated as a target with its basis passes; a
// disclaimer passes. English and Arabic.

const L = "(?<![\\p{L}\\p{N}])";
const R = "(?![\\p{L}\\p{N}])";
const re = (s: string) => new RegExp(`${L}(?:${s})${R}`, "iu");

/** Words that are a promise whoever says them. */
const WORDS = re(
  "guarantee[sd]?|guaranteeing|promis(?:e|es|ed|ing)|ضمان|مضمون|"
  + "مضمونة|يضمن|تضمن|نضمن|نعدكم?|نعد|يعد|تعد|وعد|وعدنا|نتعهد");
/** Words that promise a gain; a target with its basis may use them. */
const GAINS = [
  re("will (?:definitely |certainly )?(?:double|triple|increase|grow|rank"
    + "|reach|boost|multiply)"),
  re("\\d+(?:\\.\\d+)?\\s?%\\s+(?:more|increase|growth|uplift|lift|higher)"),
  re("ensure[sd]? (?:results|growth|sales|rankings?)"),
  re("سنضاعف|سوف (?:نضاعف|نزيد|نحقق)|ستتضاعف|ستزيد|ستضاعف|سنحقق"
    + "|زيادة\\s*\\d+\\s*٪?%"),
];

const NEGATED = re("(?:no|not|never|cannot|can't|don't|doesn't|without"
  + "|nor)(?: \\w+){0,2} (?:guarantee[sd]?|promis(?:e|es|ed|ing))"
  + "|لا (?:نضمن|نعد|نعدكم|ضمان)|دون ضمان|بلا ضمان|لا نتعهد");
const TARGET = re("targets?|aims?|aiming|goals?|projected|projection"
  + "|forecast|estimate[sd]?|range|(?:ال)?هدف|مستهدف|نستهدف|تقدير|متوقع");
const BASIS = re("based on|basis|because|rests on|baseline|assuming"
  + "|reading|from the last|بناء(?:ً)? على|استناد(?:اً|ا)?|أساس"
  + "|خط الأساس|قراءة");
const CERTAIN = re("we will|we guarantee|definitely|certainly|sure to"
  + "|سوف نضمن|نضمن");

const OTHER = new RegExp(`${L}(?:sites?|websites?|pages?|ads?|banners?`
  + "|headlines?|slogans?|taglines?|copy|posts?|listings?|offers?"
  + "|competitors?|rivals?|clients?|brands?|businesses|business|firms?"
  + "|compan(?:y|ies)|customers?|reviews?|reviewers?|they|their|its"
  + "|الموقع|موقع|الصفحة|صفحة|الإعلان|إعلان|المنافس|منافس|العميل|الشركة"
  + `|الشعار|العرض|المراجع|الزبون)${R}`, "giu");
const SELF = new RegExp(`${L}(?:we|our|us|i|my|agency|mubinflow|the plan`
  + "|this plan|the programme|نحن|نا|وكالتنا|خدماتنا|خطتنا|لدينا"
  + `)${R}|(?<=[\\p{L}])نا${R}`, "giu");

const ARABIC = /\p{Script=Arabic}/u;

const last = (re_: RegExp, s: string): number => {
  let at = -1;
  for (const m of s.matchAll(re_)) at = m.index ?? -1;
  return at;
};

/** Whether the words just before `at` name someone else as speaking:
 * the nearer of an outside party and the agency decides. */
const spokenByOther = (s: string, at: number, len = 0): boolean => {
  const clause = s.slice(0, at).split(/[,،:;]/).pop() ?? "";
  if (last(OTHER, clause) > last(SELF, clause)) return true;
  if (!ARABIC.test(s.slice(at, at + len))) return false;
  // Arabic puts the speaker after the verb: "يعد الموقع بـ…".
  const next = s.slice(at + len).split(/[,،:;]/)[0] ?? "";
  const near = next.split(/\s+/).slice(0, 4).join(" ");
  return last(OTHER, near) >= 0 && last(SELF, near) < 0;
};

const sentences = (s: string): string[] =>
  s.split(/(?<=[.!?؟])\s+|\n+/u).filter((x) => x.trim() !== "");

const ownPromise = (s: string): boolean => {
  if (NEGATED.test(s)) return false;
  const w = WORDS.exec(s);
  if (w && !spokenByOther(s, w.index, w[0].length)) return true;
  const stated = TARGET.test(s) && BASIS.test(s) && !CERTAIN.test(s);
  for (const g of GAINS) {
    const m = g.exec(s);
    if (m && !stated && !spokenByOther(s, m.index, m[0].length)) return true;
  }
  return false;
};

/** Whether a text promises a result of the agency's own work. */
export const marketingPromises = (s: string): boolean =>
  sentences(s).some(ownPromise);

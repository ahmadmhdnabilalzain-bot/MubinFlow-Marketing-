// The words that say agents did the work (4bn), in Arabic and English.
// An estate, travel or insurance agent is an honest word and stays.

/** Arabic vowel marks and the stretching stroke, read as not there. */
export const MARKETING_ARABIC_MARKS = /[\u064B-\u0652\u0640]/g;

// "agent(s)" whole, with any ending: وكلاء، وكلاؤنا، وكلائنا، الوكيل
const AGENT = "(?:ال)?(?:وكلا[ءئؤ]|وكيل)\\p{L}*(?!\\p{L})"
  // the business's own kind of agent: estate, travel, insurance
  + "(?!\\s+(?:ال)?(?:عقار|سفر|توزيع|تأمين|شحن|سياح|مبيعات))";
// done, finished, prepared, wrote, designed, carried out, worked
const DID = "(?<!\\p{L})[وف]?(?:(?:[أا](?:نجز|نهى|نهو|تم|كمل|نتج)"
  + "|كتب|صمم|نفذ|عمل|قام)\\p{L}*|[أا]عد(?:[وت]\\p{L}*)?(?!\\p{L}))";
// a count before the agents: digits, number words and their forms, or
// "a team of", "several of"
const UNIT = "(?:واحد|[إا]حدى|[أا]حد|[إا]ثنت?[اي]|(?:ثلاث|[أا]ربع|خمس|ست"
  + "|سبع|ثماني?|تسع|عشر)(?:[ةه]|ون|ين)?|عشرون|عشرين|مائة|مئة)";
const MANY = "(?:عدة|بضعة?|فريق|مجموعة|عدد|كثير|العديد|[0-9٠-٩]+)";
const COUNT = `(?:(?:${UNIT}|${MANY})(?:\\s+و?${UNIT})*\\s+(?:من\\s+)?)?`;
const BY = "(?:بواسطة|من قبل|من (?:[إا]عداد|[إا]نجاز|تنفيذ|كتابة"
  + "|تصميم|[إا]نتاج|عمل))";

const HONEST = "(?<!\\b(?:estate|travel|insurance|letting|property|sales)"
  + "[\\s-]+)";
const WORK = "(?:finished|completed|wrote|written|prepared|created|built"
  + "|drafted|designed|delivered|did|done)";

/** Agents said to have done the work, or to be machines. */
export const MARKETING_AGENT_SOURCES: readonly string[] = [
  "(?:وكلاء|وكلاؤ\\p{L}*|وكيل)\\s+(?:ال)?"
    + "(?:ذكاء|ذكي\\p{L}*|آلي\\p{L}*|أتمتة|افتراضي\\p{L}*)",
  `${DID}\\s+${COUNT}${AGENT}`,
  `${AGENT}\\s+(?:الذين\\s+)?${DID}`,
  `${BY}\\s+${COUNT}${AGENT}`,
  "\\bai\\s+agents?\\b",
  "\\b(?:our|the agency'?s|specialist)\\s+agents\\b",
  `${HONEST}\\bagents?\\s+(?:worked|ran|made|produced|were used|spent)\\b`,
  `\\b(?:the|these|those)\\s+agents\\s+(?:ha(?:ve|d)\\s+)?${WORK}\\b`,
  `\\b${WORK}\\s+by\\s+(?:(?:the|these|those|an?|(?:a|our) team of)\\s+)?`
    + "agents?\\b",
];

// Named trigger words for comment crisis detection, English and Arabic.
// Topics follow skills/social-listening/crisis-thresholds.md section 3,
// read 2026-12-10: health, finance and legal claims go to level 2 at the
// first credible claim whatever the volume; religious or national
// sensitivity and anything touching a ruler or a government body goes
// straight to the account manager. Each entry carries its source: the
// pack section, and [judgment] where the pack marks the list as ours.
// A match is a prompt for a person to read the post, never a finding of
// fact. Arabic entries are written plainly and compared after
// marketingArabicNormalise, so spelling variants of alef, ya and ta
// marbuta meet.
import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingArabicStems } from "./arabic-words";

export type SpikeTopic = "safety-health" | "finance" | "legal"
  | "religious-national" | "government" | "boycott";

export interface SpikeWord {
  readonly word: string;
  readonly lang: "en" | "ar";
  readonly topic: SpikeTopic;
  readonly source: string;
}

const S3 = "social-listening/crisis-thresholds.md s3 [judgment]";
const w = (lang: "en" | "ar", topic: SpikeTopic, words: string[]):
  SpikeWord[] => words.map((word) => ({ word, lang, topic, source: S3 }));

export const SPIKE_WORDS: readonly SpikeWord[] = [
  ...w("en", "safety-health", ["poisoning", "food poisoning", "injured",
    "injury", "allergic reaction", "hospital", "recall", "unsafe", "fire",
    "burned", "died", "dangerous"]),
  ...w("en", "finance", ["scam", "fraud", "stole", "stolen", "overcharged",
    "no refund", "ripped off", "fake"]),
  ...w("en", "legal", ["lawsuit", "sue", "police", "lawyer", "court",
    "illegal", "report you"]),
  ...w("en", "religious-national", ["haram", "blasphemy", "offensive to",
    "insulting islam", "disrespect the flag"]),
  ...w("en", "government", ["ministry", "regulator", "municipality",
    "authority", "ban this"]),
  ...w("en", "boycott", ["boycott", "shut down", "never again"]),
  ...w("ar", "safety-health", ["تسمم", "تسمم غذائي", "إصابة", "حريق",
    "مستشفى", "خطر", "حساسية", "سحب المنتج", "مات", "وفاة"]),
  ...w("ar", "finance", ["نصب", "احتيال", "سرقة", "نصابين", "استرداد",
    "مزور"]),
  ...w("ar", "legal", ["دعوى", "قضية", "شرطة", "محامي", "محكمة", "غير قانوني",
    "بلاغ"]),
  ...w("ar", "religious-national", ["حرام", "إساءة للدين", "اساءة للاسلام",
    "العلم", "استهزاء"]),
  ...w("ar", "government", ["الوزارة", "البلدية", "الهيئة", "جهة رقابية",
    "حماية المستهلك"]),
  ...w("ar", "boycott", ["مقاطعة", "قاطعوا", "لن أعود", "اغلاق"]),
];

/** Topics that go to level 2 at the first credible claim. */
export const SPIKE_LEVEL2_TOPICS: readonly SpikeTopic[] =
  ["safety-health", "finance", "legal"];

/** Topics that go straight to the account manager. */
export const SPIKE_DIRECT_TOPICS: readonly SpikeTopic[] =
  ["religious-national", "government"];

/** A word as written and with its attached particles taken off; "lil"
 * is also read back as the article, for words listed with it. */
function readings(word: string): Set<string> {
  const stems = marketingArabicStems(word);
  return new Set([...stems, ...stems.filter((x) => x.startsWith("لل"))
    .map((x) => `ال${x.slice(2)}`)]);
}

const words = (t: string) => marketingArabicNormalise(t).split(" ")
  .filter(Boolean);
const prepare = (list: readonly SpikeWord[]) =>
  list.map((e) => ({ e, key: words(e.word) }));
const PREPARED = prepare(SPIKE_WORDS);

/** Entries found in a text, on whole words or whole phrases. */
export function spikeWordHits(text: string,
  list: readonly SpikeWord[] = SPIKE_WORDS): SpikeWord[] {
  const t = words(text).map(readings);
  const found = (key: string[]) => key.length > 0 && t.some((_w, i) =>
    key.every((k, n) => t[i + n]?.has(k) === true));
  const prepared = list === SPIKE_WORDS ? PREPARED : prepare(list);
  return prepared.filter((p) => found(p.key)).map((p) => p.e);
}

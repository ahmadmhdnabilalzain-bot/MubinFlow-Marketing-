// Lists as data, for the case for attention. English and Arabic; the
// reach promises also in the other languages clients here order (4rk).

/** A reason to act that is no reason: refused as a bare answer. */
export const MARKETING_BARE_NONE: readonly string[] = [
  "none", "n/a", "na", "nil", "no", "nothing", "-", "x", "engagement",
  "likes", "interaction", "not applicable", "تفاعل", "لا شيء", "لا",
  "لا يوجد", "غير متاح",
];

/** Promises of reach: nobody can promise them. */
export const MARKETING_REACH_PROMISES: readonly string[] = [
  "go viral", "goes viral", "going viral", "will be viral", "will trend",
  "will be trending", "guaranteed views", "guaranteed reach",
  "guaranteed likes", "guaranteed followers", "guaranteed engagement",
  "millions of views", "sure to trend", "سينتشر", "ستنتشر",
  "مشاهدات مضمونة", "وصول مضمون", "تفاعل مضمون", "سيصبح ترند",
  // French
  "devenir virale", "devenir viral", "deviendra viral", "vues garanties",
  "portée garantie", "abonnés garantis",
  // Hindi and Urdu
  "वायरल होगा", "वायरल होगी", "गारंटीड व्यूज़",
  "وائرل ہوگا", "وائرل ہوگی", "ویوز کی ضمانت",
  // Russian
  "станет вирусным", "станет вирусной", "гарантированные просмотры",
  "гарантированный охват",
  // Chinese
  "保证爆红", "一定爆红", "保证播放量", "保证曝光",
  // Tagalog
  "magba-viral", "magiging viral", "siguradong views",
];

/** A phrase in a hook that makes a claim, and so needs its proof. */
export type MarketingClaimCue = { cue: string; pattern: string };

export const MARKETING_CLAIM_CUES: readonly MarketingClaimCue[] = [
  { cue: "a percentage", pattern: "\\d[\\d.,]*\\s?%|%\\s?\\d|٪" },
  { cue: "a price or currency", pattern:
    "\\b(aed|usd|dhs?|dirhams?|dollars?)\\b|د\\.إ|درهم|دراهم" },
  { cue: "a superlative", pattern:
    "\\b(best|cheapest|fastest|biggest|largest|greatest|finest|top[- ]rated"
    + "|unbeatable|world[- ]class)\\b|أفضل|أرخص|أسرع|أكبر|الأفضل" },
  { cue: "number one", pattern:
    "\\bnumber (one|1)\\b|\\bno\\.? ?1\\b|#1|رقم (1|واحد)|الأول" },
  { cue: "a guarantee", pattern:
    "\\bguarantee[ds]?\\b|\\bmoney[- ]back\\b|ضمان|مضمون" },
  { cue: "scarcity or a deadline", pattern:
    "\\bonly \\d+\\b|\\b\\d+ (left|remaining)\\b|\\blast chance\\b"
    + "|\\blimited (time|stock|offer|slots?|places)\\b|\\btoday only\\b"
    + "|\\bends? (today|tonight|soon|on)\\b|\\bhurry\\b|\\bdeadline\\b"
    + "|\\bby the \\d+(st|nd|rd|th)\\b|\\border by\\b|كمية محدودة|آخر فرصة"
    + "|اليوم فقط|ينتهي" },
  { cue: "certified, licensed or approved", pattern:
    "\\b(certified|licen[sc]ed|approved|accredited|authori[sz]ed)\\b"
    + "|معتمد|مرخص|مرخّص|مصرح" },
];

const strip = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")
  .trim();

/** Whether an answer is only a bare word from the list. */
export function marketingIsBareNone(s: string): boolean {
  return MARKETING_BARE_NONE.some((w) => strip(w) === strip(s));
}

/** The reach promises a text makes, as written in the list. */
export function marketingReachPromises(s: string): string[] {
  const t = s.toLowerCase();
  return MARKETING_REACH_PROMISES.filter((p) => t.includes(p));
}

/** The claim cues a hook matches: the cue and the words matched. */
export function marketingClaimCues(s: string):
  { cue: string; matched: string }[] {
  const out: { cue: string; matched: string }[] = [];
  for (const c of MARKETING_CLAIM_CUES) {
    const m = new RegExp(c.pattern, "iu").exec(s);
    if (m) out.push({ cue: c.cue, matched: m[0] });
  }
  return out;
}

/** A text with case, spaces and marks set aside, to compare fields. */
export const marketingSameText = (s: string) => s.toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "");

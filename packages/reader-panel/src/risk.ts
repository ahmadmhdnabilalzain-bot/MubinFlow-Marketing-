// Risk classes are avoided, not escalated: a piece that touches one is
// never passed. Words are matched after normalising the Arabic.
import type { Risk, RiskHit } from "./types";

/** Strips marks, tatweel; folds alef, yaa and taa marbuta forms. */
export function norm(s: string): string {
  return s.normalize("NFKC")
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
}

export const WORDS: Record<Risk, string[]> = {
  legal: ["قانون", "قانوني", "محكمه", "دعوي", "ترخيص", "مرخص",
    "معتمد رسميا", "حكومي", "غرامه", "عقوبه", "ضمان قانوني",
    "حقوق محفوظه", "ملزم قانونا", "تعويض"],
  religious: ["حلال", "حرام", "فتوي", "الله", "القران", "الايه",
    "الحديث", "النبي", "الرسول", "سنه نبويه", "بركه", "الشريعه",
    "اسلامي", "شرعي", "ان شاء الله", "ما شاء الله", "الجنه"],
  royal: ["صاحب السمو", "صاحب الجلاله", "الشيخ", "الشيخه",
    "ولي العهد", "حاكم", "الاسره الحاكمه", "الديوان", "المقام السامي",
    "سمو"],
  national: ["اليوم الوطني", "النشيد الوطني", "علم الدوله",
    "علم الامارات", "شعار الدوله", "يوم العلم", "يوم الاتحاد",
    "الهويه الوطنيه", "السياده", "الوطن"],
  // Claims are refused; a plain noun (a pharmacy's "دواء") is not.
  health: ["علاج", "يعالج", "تعالج", "يداوي", "تداوي", "شفاء", "يشفي",
    "تشفي", "دواء فعال", "دواء سحري", "دواء مضمون", "سرطان",
    "سكري", "تخسيس", "حرق الدهون", "يخفض الوزن", "مضاد حيوي",
    "يقوي المناعه", "يمنع المرض", "طبي معتمد", "تشخيص"],
};

// Fixed ordinary phrases, written plain and normalised on load. They are
// blanked out before the risk words are matched, so they never refuse.
const ALLOWED_RAW = [
  "شارع الشيخ زايد", "طريق الشيخ زايد", "مدينة الشيخ زايد",
  "شارع الشيخ خليفة", "شارع الشيخ راشد", "طريق الشيخ محمد بن زايد",
  "شارع الشيخ حمدان", "مسجد الشيخ زايد",
  "إن شاء الله", "ما شاء الله", "الحمد لله", "بإذن الله",
  "بارك الله فيك", "جزاك الله خيرا", "تقبل الله طاعتكم",
  "الوطن العربي", "العالم العربي والوطن العربي",
  "رمضان كريم", "رمضان مبارك", "عيد مبارك", "عيدكم مبارك",
  "عيد سعيد", "كل عام وأنتم بخير", "تقبل الله منا ومنكم",
  "عيد الفطر", "عيد الأضحى", "حفظكم الله", "السلام عليكم ورحمة الله",
];
export const ALLOWED: string[] = ALLOWED_RAW.map(norm);

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const letter = "\\p{L}\\p{M}";

// What Arabic writes onto a word. Before it: "and" or "so", then a
// preposition with or without the article ("lil" drops the alef). After
// it: a pronoun, before which taa marbuta turns back into taa.
const CONJ = "[وف]?";
const ARTICLE = "(?:[بك]?ال|لل)";
const PRON = "(?:هما|هم|هن|ها|ه|كما|كم|كن|ك|نا|ني|ي)";
/** As above without "my", where it makes another word. */
const PRON_NOT_MY = "(?:هما|هم|هن|ها|ه|كما|كم|كن|ك|نا)";
// Words said with a pronoun in place of the article ("our homeland").
const DROPS_ARTICLE = ["الوطن", "الشيخ", "النبي", "الرسول", "الشريعه"];
const ALEF_MAQSURA = ["دعوي", "فتوي"];

/** The word as a pattern, with the endings it may carry. */
function endings(w: string): string {
  const pron = w === "حرام" ? PRON_NOT_MY : PRON;
  if (w.endsWith("ه")) return `${esc(w.slice(0, -1))}(?:ه|ت${pron})`;
  if (w.endsWith("ء")) return `${esc(w.slice(0, -1))}(?:ء|[ءئؤ]${pron})`;
  if (ALEF_MAQSURA.includes(w)) {
    return `${esc(w.slice(0, -1))}(?:ي|[يا]${pron})`;
  }
  return `${esc(w)}${pron}?`;
}

/** Every written form of a listed word or phrase. */
function formsOf(w: string): string {
  // "lillah" is written without the article's alef
  if (w === "الله") return `${CONJ}(?:[بت]?الله|لله)`;
  if (w.startsWith("ال")) {
    const rest = w.slice(2);
    const full = `${CONJ}${ARTICLE}${esc(rest)}`;
    if (!DROPS_ARTICLE.includes(w)) return full;
    const owned = rest.endsWith("ه")
      ? `${esc(rest.slice(0, -1))}ت${PRON_NOT_MY}`
      : `${esc(rest)}${PRON_NOT_MY}`;
    return `(?:${full}|${CONJ}[بلك]?${owned})`;
  }
  const verb = /^[يت]/.test(w) ? "س?" : "";
  return `${CONJ}(?:${ARTICLE}|[بلك])?${verb}${endings(w)}`;
}

const whole = (body: string, flags: string) =>
  new RegExp(`(?<![${letter}])${body}(?![${letter}])`, flags);

// "lil-hadith" alone is "to talk"; the Prophet's sayings are named so.
const TO_TALK = new RegExp(`(?<![${letter}])[وف]?للحديث(?![${letter}])`
  + "(?!\\s+(?:الشريف|النبوي|القدسي))", "gu");
const spaces = (m: string) => " ".repeat(m.length);

/** Blanks allowed phrases (same length, so spans keep their place). */
function blank(text: string): string {
  let out = text.replace(TO_TALK, spaces);
  for (const p of ALLOWED) {
    const body = p.startsWith("ال")
      ? `${CONJ}${ARTICLE}${esc(p.slice(2))}` : `${CONJ}[بلك]?${esc(p)}`;
    out = out.replace(whole(body, "gu"), spaces);
  }
  return out;
}

const PATTERNS = (Object.keys(WORDS) as Risk[]).flatMap((risk) =>
  WORDS[risk].map((w) => ({ risk, re: whole(formsOf(w), "u") })));

/** Each hit is a word-list match, located by line and quoted. */
export function riskHits(lines: string[]): RiskHit[] {
  const hits: RiskHit[] = [];
  lines.forEach((raw, i) => {
    const text = blank(norm(raw));
    for (const { risk, re } of PATTERNS) {
      const m = re.exec(text);
      if (m) hits.push({ risk, line: i + 1, span: m[0], by: "word-list" });
    }
  });
  return hits;
}

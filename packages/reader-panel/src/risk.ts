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

/** Blanks allowed phrases (same length, so spans keep their place). */
function blank(text: string): string {
  let out = text;
  for (const p of ALLOWED) {
    const re = new RegExp(
      `(?<![${letter}])[وفبلك]?${esc(p)}(?![${letter}])`, "gu");
    out = out.replace(re, (m) => " ".repeat(m.length));
  }
  return out;
}

/** Each hit is a word-list match, located by line and quoted. */
export function riskHits(lines: string[]): RiskHit[] {
  const hits: RiskHit[] = [];
  lines.forEach((raw, i) => {
    const text = blank(norm(raw));
    for (const risk of Object.keys(WORDS) as Risk[]) {
      for (const w of WORDS[risk]) {
        const pre = w.startsWith("ال") ? "[وفبلك]?" : "(?:[وفبلك]?ال)?";
        const re = new RegExp(
          `(?<![${letter}])${pre}${esc(w)}(?![${letter}])`, "u");
        const m = re.exec(text);
        if (m) {
          hits.push({ risk, line: i + 1, span: m[0], by: "word-list" });
        }
      }
    }
  });
  return hits;
}

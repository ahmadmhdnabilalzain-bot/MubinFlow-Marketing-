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
  health: ["علاج", "يعالج", "شفاء", "يشفي", "دواء", "سرطان",
    "سكري", "تخسيس", "حرق الدهون", "يخفض الوزن", "مضاد حيوي",
    "يقوي المناعه", "يمنع المرض", "طبي معتمد", "تشخيص"],
};

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const letter = "\\p{L}\\p{M}";

/** Each hit is a word-list match, located by line and quoted. */
export function riskHits(lines: string[]): RiskHit[] {
  const hits: RiskHit[] = [];
  lines.forEach((raw, i) => {
    const text = norm(raw);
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

/**
 * Words whose change reverses or alters a meaning, so that a script and
 * a transcript must never differ on them, whatever the share of words
 * that differ. Compared after the same normalising as the text, so
 * spelling here may use any form of alif, ya or ta marbuta. The list is
 * data: an operator may pass another list as `neverDiffer`.
 */
export const MARKETING_ARABIC_NEVER_DIFFER: readonly string[] = [
  // negations and exceptions
  "لا", "لن", "لم", "ليس", "ليست", "ليسوا", "لست", "لسنا", "غير",
  "بدون", "دون", "ما", "إلا", "سوى", "عدم",
  // units and teens
  "واحد", "واحدة", "اثنان", "اثنين", "اثنتان", "اثنتين", "ثلاثة", "ثلاث",
  "أربعة", "أربع", "خمسة", "خمس", "ستة", "ست", "سبعة", "سبع", "ثمانية",
  "ثماني", "ثمان", "تسعة", "تسع", "عشرة", "عشر", "أحد", "إحدى",
  // tens
  "عشرون", "عشرين", "ثلاثون", "ثلاثين", "أربعون", "أربعين", "خمسون",
  "خمسين", "ستون", "ستين", "سبعون", "سبعين", "ثمانون", "ثمانين",
  "تسعون", "تسعين",
  // hundreds, thousands, millions and fractions
  "مئة", "مائة", "مئتان", "مئتين", "مائتان", "مائتين", "ألف", "ألفان",
  "ألفين", "آلاف", "مليون", "ملايين", "مليار", "نصف", "ربع", "ثلث",
  "ثلثين", "ثلثان", "أول", "ثاني", "ثالث", "رابع", "خامس",
  // days
  "السبت", "الأحد", "الاثنين", "الإثنين", "الثلاثاء", "الأربعاء",
  "الخميس", "الجمعة", "سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس",
  "جمعة",
  // months: Gregorian in the Levant and Iraq, and in the Gulf and Egypt
  "كانون", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب",
  "أيلول", "تشرين", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  // months: Hijri
  "محرم", "صفر", "ربيع", "جمادى", "رجب", "شعبان", "رمضان", "شوال",
  "القعدة", "الحجة",
  // currency, measures and periods
  "درهم", "دراهم", "دينار", "دنانير", "ريال", "ريالات", "دولار",
  "دولارات", "فلس", "فلوس", "بالمئة", "بالمائة", "كيلو", "كيلوغرام",
  "غرام", "جرام", "متر", "أمتار", "ساعة", "ساعات", "دقيقة", "دقائق",
  "يوم", "أيام", "شهر", "أشهر", "شهور", "سنة", "سنوات", "أسبوع",
  "أسابيع",
  // more exceptions and negations
  "عدا", "لولا", "بلا", "خلا", "حاشا", "ماعدا", "باستثناء", "ليسا",
  "ليستا", "لسن",
  // absolute claims
  "مجانا", "مجاني", "مضمون", "مضمونة", "مجانية", "مجانيا", "مجان", "بلاش",
  "ضمان", "مضمونا",
  // ordinals, both genders, and their adverbs
  "الأول", "الأولى", "أولى", "الثانية", "ثانية", "الثالثة", "ثالثة",
  "الرابعة", "رابعة", "الخامسة", "خامسة", "السادس", "سادس", "السادسة",
  "سادسة", "السابع", "سابع", "السابعة", "سابعة", "الثامن", "ثامن",
  "الثامنة", "ثامنة", "التاسع", "تاسع", "التاسعة", "تاسعة", "العاشر",
  "عاشر", "العاشرة", "عاشرة", "أولا", "ثانيا", "ثالثا", "رابعا", "خامسا",
  "سادسا", "سابعا", "ثامنا", "تاسعا", "عاشرا",
  // fractions
  "سدس", "ثمن", "أرباع", "أخماس", "أثلاث", "أسداس", "أسباع", "أثمان",
  // hundreds, plurals and forms of thousand, million and billion
  "ثلاثمئة", "ثلاثمائة", "أربعمئة", "أربعمائة", "خمسمئة", "خمسمائة",
  "ستمئة", "ستمائة", "سبعمئة", "سبعمائة", "ثمانمئة", "ثمانمائة",
  "تسعمئة", "تسعمائة", "مئات", "عشرات", "مليونين", "مليونان", "ملياران",
  "مليارين", "ألفا", "ألفي", "مئتا", "مئتي", "اثنا", "اثني",
  // duals and adjectives of time
  "ساعتين", "ساعتان", "يومين", "يومان", "شهرين", "شهران", "سنتين",
  "سنتان", "أسبوعين", "أسبوعان", "يومي", "شهري", "أسبوعي", "سنوي",
  // colloquial and Maghreb days and months
  "اتنين", "إتنين", "تلات", "تلاتا", "تلاتاء", "اربعا", "الاربعا", "حد",
  "الحد", "جانفي", "فيفري", "أفريل", "ماي", "جوان", "جويلية", "أوت",
  "غشت", "شتنبر", "نونبر", "دجنبر",
  // more units and currencies
  "كيلومتر", "سنتيمتر", "ميجابايت", "جيجابايت", "ميجا", "جيجا", "لتر",
  "جنيه", "يورو", "ليرة", "روبية",
  // the same ideas in Latin script
  "no", "not", "never", "without", "except", "free", "guaranteed", "aed",
  "usd", "sar", "eur", "gbp", "dirham", "dirhams", "dollar", "dollars",
  "percent", "monday", "tuesday", "wednesday", "thursday", "friday",
  "saturday", "sunday", "january", "february", "march", "april", "may",
  "june", "july", "august", "september", "october", "november",
  "december", "fee", "fees", "only", "sale", "off",
];

const FIRST = ["\u0648", "\u0641"];
const SECOND = ["\u0628", "\u0644", "\u0643"];
const ARTICLE = "\u0627\u0644";

/** The word and what is left of it when attached particles are taken
 * off: wa or fa, then ba, la or ka, then the article (and la with the
 * article, written as two la). Words of fewer than two letters are
 * never left. Anything that is not a string gives an empty list. */
export function marketingArabicStems(word: unknown): string[] {
  if (typeof word !== "string") return [];
  const out = new Set<string>([word]);
  const stage = (from: string[], take: string[]) => {
    for (const w of from) {
      for (const p of take) {
        if (w.startsWith(p) && w.length - p.length >= 2) {
          out.add(w.slice(p.length));
        }
      }
    }
  };
  stage([word], FIRST);
  stage([...out], SECOND);
  stage([...out], [ARTICLE]);
  for (const w of [...out]) {
    if (w.startsWith("\u0644\u0644") && w.length > 3) out.add(w.slice(2));
  }
  return [...out];
}

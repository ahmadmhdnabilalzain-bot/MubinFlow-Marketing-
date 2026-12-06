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
  // absolute claims
  "مجانا", "مجاني", "مضمون", "مضمونة",
  // the same ideas in Latin script
  "no", "not", "never", "without", "except", "free", "guaranteed", "aed",
  "usd", "sar", "eur", "gbp", "dirham", "dirhams", "dollar", "dollars",
  "percent", "monday", "tuesday", "wednesday", "thursday", "friday",
  "saturday", "sunday", "january", "february", "march", "april", "may",
  "june", "july", "august", "september", "october", "november",
  "december",
];

import type { Bi } from "./i18n";

export interface Service {
  id: string;
  name: Bi;
  blurb: Bi;
  minutes: number;
  from: number;
}

export const SERVICES: Service[] = [
  { id: "checkup", minutes: 45, from: 250,
    name: { en: "Check-up and clean", ar: "فحص وتنظيف" },
    blurb: {
      en: "A full look, a scale and polish, and a plain plan.",
      ar: "فحص شامل وتنظيف وتلميع وخطة واضحة.",
    } },
  { id: "whitening", minutes: 60, from: 900,
    name: { en: "Whitening", ar: "تبييض الأسنان" },
    blurb: {
      en: "Up to six shades lighter in one visit, gentle on gums.",
      ar: "حتى ست درجات أفتح في زيارة واحدة، ولطيف على اللثة.",
    } },
  { id: "aligners", minutes: 40, from: 6500,
    name: { en: "Clear aligners", ar: "التقويم الشفاف" },
    blurb: {
      en: "A digital scan, a preview of the finish, no wires.",
      ar: "مسح رقمي ومعاينة للنتيجة النهائية دون أسلاك.",
    } },
  { id: "implants", minutes: 90, from: 4800,
    name: { en: "Implants", ar: "زراعة الأسنان" },
    blurb: {
      en: "One tooth or several, planned from a 3D scan.",
      ar: "سن واحد أو عدة أسنان، بتخطيط من مسح ثلاثي الأبعاد.",
    } },
  { id: "veneers", minutes: 75, from: 1800,
    name: { en: "Veneers", ar: "القشور التجميلية" },
    blurb: {
      en: "Thin, natural shells to even out shape and shade.",
      ar: "قشور رقيقة طبيعية المظهر لتوحيد الشكل واللون.",
    } },
  { id: "kids", minutes: 30, from: 200,
    name: { en: "Children's dentistry", ar: "أسنان الأطفال" },
    blurb: {
      en: "Short, friendly visits for ages two and up.",
      ar: "زيارات قصيرة وودودة للأطفال من عمر سنتين.",
    } },
  { id: "rootcanal", minutes: 90, from: 1200,
    name: { en: "Root canal", ar: "علاج العصب" },
    blurb: {
      en: "Pain relief first, then a careful, single-visit repair.",
      ar: "تخفيف الألم أولاً ثم علاج دقيق في زيارة واحدة.",
    } },
  { id: "urgent", minutes: 30, from: 300,
    name: { en: "Same-day pain visit", ar: "زيارة ألم في اليوم نفسه" },
    blurb: {
      en: "Call before noon and we see you the same day.",
      ar: "اتصل قبل الظهر وسنراك في اليوم نفسه.",
    } },
];

export interface Doctor {
  id: string;
  name: Bi;
  role: Bi;
  focus: Bi;
  langs: Bi;
  hue: number;
}

export const DOCTORS: Doctor[] = [
  { id: "layla", hue: 172,
    name: { en: "Dr Layla Haddad", ar: "د. ليلى حداد" },
    role: { en: "Clinical lead", ar: "رئيسة الفريق الطبي" },
    focus: {
      en: "Implants and complex repairs.",
      ar: "الزراعة والحالات المعقدة.",
    },
    langs: { en: "Arabic, English", ar: "العربية، الإنجليزية" } },
  { id: "omar", hue: 28,
    name: { en: "Dr Omar Rahimi", ar: "د. عمر رحيمي" },
    role: { en: "Orthodontist", ar: "أخصائي تقويم" },
    focus: {
      en: "Clear aligners for teens and adults.",
      ar: "التقويم الشفاف للمراهقين والبالغين.",
    },
    langs: { en: "English, Persian, Arabic",
      ar: "الإنجليزية، الفارسية، العربية" } },
  { id: "mei", hue: 340,
    name: { en: "Dr Mei Tanaka", ar: "د. مي تاناكا" },
    role: { en: "Cosmetic dentist", ar: "طبيبة تجميل الأسنان" },
    focus: {
      en: "Whitening and veneers, shade by shade.",
      ar: "التبييض والقشور، درجة بعد درجة.",
    },
    langs: { en: "English, Japanese",
      ar: "الإنجليزية، اليابانية" } },
  { id: "samir", hue: 212,
    name: { en: "Dr Samir Nasser", ar: "د. سمير ناصر" },
    role: { en: "Family dentist", ar: "طبيب أسنان للعائلة" },
    focus: {
      en: "Children, check-ups and nervous first visits.",
      ar: "الأطفال والفحوص والزيارات الأولى للقلقين.",
    },
    langs: { en: "Arabic, English, French",
      ar: "العربية، الإنجليزية، الفرنسية" } },
];

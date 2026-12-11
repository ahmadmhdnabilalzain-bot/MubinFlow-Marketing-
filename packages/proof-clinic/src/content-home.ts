import type { Bi } from "./i18n";

export const HERO = {
  eyebrow: { en: "Jumeirah 1, Dubai", ar: "جميرا 1، دبي" } as Bi,
  title: {
    en: "A dentist visit that feels unhurried.",
    ar: "زيارة أسنان بلا استعجال.",
  } as Bi,
  lead: {
    en: "Clear prices, one doctor from start to finish, and "
      + "evening appointments that fit a working day.",
    ar: "أسعار واضحة، وطبيب واحد من البداية إلى النهاية، "
      + "ومواعيد مسائية تناسب يوم العمل.",
  } as Bi,
  trust: {
    en: "We call within two working hours to confirm.",
    ar: "نتصل بك خلال ساعتي عمل للتأكيد.",
  } as Bi,
};

export const FACTS: { value: Bi; label: Bi }[] = [
  { value: { en: "9pm", ar: "9 م" },
    label: { en: "last appointment, six days a week",
      ar: "آخر موعد، ستة أيام في الأسبوع" } },
  { value: { en: "1 doctor", ar: "طبيب واحد" },
    label: { en: "from first look to final check",
      ar: "من الفحص الأول إلى الفحص الأخير" } },
  { value: { en: "AED 0", ar: "0 درهم" },
    label: { en: "surprises: the price is agreed first",
      ar: "مفاجآت: نتفق على السعر أولاً" } },
];

export const STEPS: { title: Bi; text: Bi }[] = [
  { title: { en: "Tell us when", ar: "أخبرنا بالموعد" },
    text: { en: "Pick a day and a time window. Two minutes.",
      ar: "اختر اليوم والفترة. دقيقتان فقط." } },
  { title: { en: "We call you", ar: "نتصل بك" },
    text: { en: "A coordinator confirms the slot and answers "
      + "questions.", ar: "منسّقة تؤكد الموعد وتجيب عن أسئلتك." } },
  { title: { en: "See your doctor", ar: "قابل طبيبك" },
    text: { en: "A plan and a price on paper before any "
      + "treatment.", ar: "خطة وسعر مكتوبان قبل أي علاج." } },
];

export const SECTION = {
  services: { en: "What we treat", ar: "ما نعالجه" } as Bi,
  all: { en: "See all services and prices",
    ar: "كل الخدمات والأسعار" } as Bi,
  steps: { en: "How a first visit works",
    ar: "كيف تسير الزيارة الأولى" } as Bi,
  doctors: { en: "Meet the doctors", ar: "تعرّف على الأطباء" } as Bi,
  visit: { en: "Find us", ar: "موقعنا" } as Bi,
  cta: { en: "Ready when you are.", ar: "جاهزون متى شئت." } as Bi,
  ctaText: {
    en: "Choose a day and we will do the rest.",
    ar: "اختر يوماً ونتولى الباقي.",
  } as Bi,
};

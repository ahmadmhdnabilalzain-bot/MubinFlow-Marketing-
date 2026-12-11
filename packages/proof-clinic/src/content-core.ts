import type { Bi, PageId } from "./i18n";

export const BRAND: Bi = { en: "Sadaf Dental", ar: "صدف لطب الأسنان" };
export const SITE_URL = "https://sadaf-dental.example";

export const NAV: { page: PageId; label: Bi }[] = [
  { page: "home", label: { en: "Home", ar: "الرئيسية" } },
  { page: "services", label: { en: "Services", ar: "الخدمات" } },
  { page: "doctors", label: { en: "Doctors", ar: "الأطباء" } },
  { page: "book", label: { en: "Book", ar: "الحجز" } },
];

export const LANG_SWITCH: Bi = { en: "العربية", ar: "English" };

export const BOOK_CTA: Bi = { en: "Book a visit", ar: "احجز موعدك" };

export const META: Record<PageId, { title: Bi; description: Bi }> = {
  home: {
    title: {
      en: "Sadaf Dental | Family dentist in Jumeirah, Dubai",
      ar: "صدف لطب الأسنان | عيادة أسنان للعائلة في جميرا، دبي",
    },
    description: {
      en: "A calm dental clinic in Jumeirah 1. Clear prices, "
        + "evening and weekend visits, English and Arabic.",
      ar: "عيادة أسنان هادئة في جميرا 1. أسعار واضحة، ومواعيد "
        + "مسائية وفي عطلة الأسبوع، بالعربية والإنجليزية.",
    },
  },
  services: {
    title: {
      en: "Dental services and prices | Sadaf Dental",
      ar: "خدمات الأسنان والأسعار | صدف لطب الأسنان",
    },
    description: {
      en: "Check-ups, whitening, aligners, implants and more, "
        + "each with a time and a starting price.",
      ar: "فحص وتبييض وتقويم شفاف وزراعة وغيرها، لكل خدمة "
        + "مدتها وسعر البداية.",
    },
  },
  doctors: {
    title: {
      en: "Our doctors | Sadaf Dental",
      ar: "أطباؤنا | صدف لطب الأسنان",
    },
    description: {
      en: "Four dentists, what each one does best and the "
        + "languages they speak.",
      ar: "أربعة أطباء أسنان، وما يتقنه كل منهم واللغات التي "
        + "يتحدثونها.",
    },
  },
  book: {
    title: {
      en: "Book a visit | Sadaf Dental",
      ar: "احجز موعدك | صدف لطب الأسنان",
    },
    description: {
      en: "Choose a day and a time. We call to confirm within "
        + "two working hours.",
      ar: "اختر اليوم والوقت. نتصل بك للتأكيد خلال ساعتي عمل.",
    },
  },
};

export const HOURS: Bi = {
  en: "Sat to Thu 8am to 9pm, Fri 2pm to 9pm",
  ar: "السبت إلى الخميس 8 ص – 9 م، الجمعة 2 م – 9 م",
};

export const ADDRESS: Bi = {
  en: "Jumeirah 1, Beach Road, Dubai",
  ar: "جميرا 1، شارع الشاطئ، دبي",
};

export const PHONE = "+971 4 555 0142";

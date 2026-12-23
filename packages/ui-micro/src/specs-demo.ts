// Gallery demo content of the micro controls: made-up sample text for
// our own gallery and proofs (a sample, never sent to a client). The
// words of the controls themselves live in the gated store.
import type { MicroLang } from "./strings";

export type Pair = { en: string; ar: string };
export const pick = (l: MicroLang, p: Pair) => p[l];

export const TEXT = {
  alerts: { en: "Payment alerts", ar: "تنبيهات الدفع" },
  terms: { en: "I accept the terms of service",
    ar: "أوافق على شروط الخدمة" },
  budget: { en: "Daily ad budget (AED)", ar: "ميزانية الإعلان اليومية (د.إ)" },
  guests: { en: "Guests", ar: "عدد الضيوف" },
  phone: { en: "Mobile number", ar: "رقم الجوال" },
  phoneHint: { en: "UAE number, for example +971 50 123 4567",
    ar: "رقم إماراتي، مثال: +971 50 123 4567" },
  emirate: { en: "Emirate", ar: "الإمارة" },
  tipBtn: { en: "Emirates ID", ar: "الهوية الإماراتية" },
  tip: { en: "Needed once to verify your trade licence holder.",
    ar: "مطلوبة مرة واحدة للتحقق من صاحب الرخصة التجارية." },
  modal: { en: "Confirm the booking", ar: "تأكيد الحجز" },
  modalOpen: { en: "Open dialog", ar: "فتح النافذة" },
  modalBody: { en: "Your table at Dubai Marina is held for 15 minutes.",
    ar: "طاولتك في دبي مارينا محجوزة لمدة ١٥ دقيقة." },
} satisfies Record<string, Pair>;

export const CITIES = (l: MicroLang) => [
  { value: "dxb", label: l === "ar" ? "دبي" : "Dubai" },
  { value: "auh", label: l === "ar" ? "أبوظبي" : "Abu Dhabi" },
  { value: "shj", label: l === "ar" ? "الشارقة" : "Sharjah" },
];

export const CRUMBS = (l: MicroLang) => l === "ar"
  ? ["الرئيسية", "الخدمات", "التراخيص", "الرخص التجارية", "تجديد الرخصة"]
  : ["Home", "Services", "Licences", "Trade licences", "Renew licence"];

export const FAQ = (l: MicroLang) => l === "ar"
  ? [{ title: "كيف أجدد رخصتي التجارية؟",
      body: "ارفع المستندات المطلوبة وسنرسل لك التأكيد خلال يوم عمل." },
    { title: "هل أحتاج إلى الهوية الإماراتية؟",
      body: "نعم، لصاحب الرخصة أو الوكيل المفوّض." },
    { title: "ما أوقات الدعم؟",
      body: "من الاثنين إلى الجمعة، بتوقيت الإمارات." }]
  : [{ title: "How do I renew my trade licence?",
      body: "Upload the documents and we confirm within one working day." },
    { title: "Do I need my Emirates ID?",
      body: "Yes, for the licence holder or the authorised agent." },
    { title: "When is support open?",
      body: "Monday to Friday, UAE time." }];

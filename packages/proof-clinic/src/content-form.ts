import type { Bi } from "./i18n";

export type FieldId =
  | "name" | "mobile" | "email" | "service" | "day" | "slot"
  | "consent";

export const LABELS: Record<FieldId, Bi> = {
  name: { en: "Full name", ar: "الاسم الكامل" },
  mobile: { en: "Mobile number", ar: "رقم الجوال" },
  email: { en: "Email (optional)",
    ar: "البريد الإلكتروني (اختياري)" },
  service: { en: "What do you need?", ar: "ما الذي تحتاجه؟" },
  day: { en: "Preferred day", ar: "اليوم المفضل" },
  slot: { en: "Time window", ar: "الفترة" },
  consent: {
    en: "You may call me about this booking.",
    ar: "أوافق على أن تتصلوا بي بخصوص هذا الحجز.",
  },
};

export const HINTS: Partial<Record<FieldId, Bi>> = {
  mobile: { en: "For example 050 123 4567",
    ar: "مثال: \u2066050 123 4567\u2069" },
};

export const SLOTS: { id: string; label: Bi }[] = [
  { id: "morning", label: { en: "Morning", ar: "صباحاً" } },
  { id: "afternoon", label: { en: "Afternoon", ar: "ظهراً" } },
  { id: "evening", label: { en: "Evening", ar: "مساءً" } },
];

export const ADD_EMAIL: Bi = { en: "Add an email (optional)",
  ar: "أضف بريداً إلكترونياً (اختياري)" };

export const CHOOSE: Bi = { en: "Choose a service",
  ar: "اختر الخدمة" };

export const ERRORS = {
  name: {
    en: "Enter your name, at least two letters.",
    ar: "أدخل اسمك، حرفان على الأقل.",
  },
  mobile: {
    en: "Enter a UAE mobile, such as 050 123 4567.",
    ar: "أدخل جوالاً إماراتياً مثل \u2066050 123 4567\u2069.",
  },
  email: {
    en: "That email looks incomplete.",
    ar: "يبدو أن البريد الإلكتروني غير مكتمل.",
  },
  service: { en: "Choose a service.", ar: "اختر الخدمة." },
  day: {
    en: "Choose a day within the next 60 days.",
    ar: "اختر يوماً خلال الستين يوماً القادمة.",
  },
  slot: { en: "Choose a time window.", ar: "اختر الفترة." },
  consent: {
    en: "Please allow us to call you.",
    ar: "يرجى السماح لنا بالاتصال بك.",
  },
} satisfies Record<Exclude<FieldId, never>, Bi>;

export const STATES = {
  summary: {
    en: "Please fix the highlighted fields.",
    ar: "يرجى تصحيح الحقول المحددة.",
  },
  sending: { en: "Sending...", ar: "جارٍ الإرسال..." },
  submit: { en: "Request this visit", ar: "اطلب هذا الموعد" },
  // a sample site: it must never say a request reached anyone
  okTitle: { en: "Sample form", ar: "موقع تجريبي" },
  okText: {
    en: "Demonstration site: nothing is sent.",
    ar: "موقع تجريبي: لا يُرسل شيء.",
  },
  ref: { en: "Reference", ar: "الرقم المرجعي" },
  failTitle: { en: "That did not send", ar: "تعذّر الإرسال" },
  failText: {
    en: "Your answers are kept. Try again, or call us.",
    ar: "إجاباتك محفوظة. حاول مرة أخرى أو اتصل بنا.",
  },
  retry: { en: "Try again", ar: "حاول مرة أخرى" },
  again: { en: "Make another request", ar: "طلب آخر" },
} satisfies Record<string, Bi>;

export type ClientMessages = {
  errors: Record<string, string>;
  states: Record<string, string>;
};

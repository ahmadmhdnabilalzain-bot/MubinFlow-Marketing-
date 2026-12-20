import type { Words } from "./types";

/** Sample words: English and formal Modern Standard Arabic (4rh). */
export const W: Words = {
  en: { name: "Full name", nameHint: "As it appears on your Emirates ID.",
    email: "Work email", emailErr: "Enter an address like name@company.ae.",
    phone: "Mobile number", phoneHint: "UAE numbers only.",
    code: "Verification code", digit: "Digit", of: "of",
    alerts: "Email me about progress", terms: "I accept the terms",
    all: "Select all", plan: "Plan", monthly: "Monthly", yearly: "Yearly",
    budget: "Monthly budget", aed: "AED", pieces: "Pieces", less: "Fewer",
    more: "More", loading: "Loading your brief", thinking: "Thinking",
    sample: "Your brief" },
  ar: { name: "الاسم الكامل", nameHint: "كما يظهر في الهوية الإماراتية.",
    email: "البريد الإلكتروني للعمل",
    emailErr: "أدخل عنواناً مثل \u2066name@company.ae\u2069.",
    phone: "رقم الجوال", phoneHint: "أرقام الإمارات فقط.",
    code: "رمز التحقق", digit: "الرقم", of: "من",
    alerts: "راسلوني بأخبار التقدم", terms: "أوافق على الشروط",
    all: "تحديد الكل", plan: "الباقة", monthly: "شهرياً", yearly: "سنوياً",
    budget: "الميزانية الشهرية", aed: "درهم", pieces: "عدد القطع",
    less: "أقل", more: "أكثر", loading: "جارٍ تحميل موجزك",
    thinking: "جارٍ التفكير", sample: "موجزك" },
};

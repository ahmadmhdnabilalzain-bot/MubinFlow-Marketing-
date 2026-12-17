// The words the components themselves speak (labels for assistive
// technology and controls). Arabic is Modern Standard Arabic.
import type { MarketingLang } from "./theme";

export type MarketingStrings = {
  menu: string; closeMenu: string; close: string; previous: string;
  next: string; play: string; pause: string; skip: string;
  monthly: string; yearly: string; perMonth: string; perYear: string;
  mostChosen: string; required: string; sent: string;
  dismiss: string; breadcrumb: string; pages: string; page: string;
  slide: string; of: string; zoom: string; compare: string;
  accept: string; decline: string; days: string; hours: string;
  minutes: string; seconds: string; ends: string; language: string;
  included: string; notIncluded: string; stepOf: string; total: string;
  before: string; after: string;
};

const en: MarketingStrings = {
  menu: "Menu", closeMenu: "Close menu", close: "Close",
  previous: "Previous", next: "Next", play: "Play", pause: "Pause",
  skip: "Skip to content", monthly: "Monthly", yearly: "Yearly",
  perMonth: "per month", perYear: "per year", mostChosen: "Most chosen",
  required: "required", sent: "Thank you. We received it.",
  dismiss: "Dismiss", breadcrumb: "Breadcrumb", pages: "Pages",
  page: "Page", slide: "Slide", of: "of", zoom: "View larger",
  compare: "Compare before and after", accept: "Accept",
  decline: "Decline", days: "days", hours: "hours", minutes: "minutes",
  seconds: "seconds", ends: "Offer ends in", language: "Language",
  included: "Included", notIncluded: "Not included", stepOf: "Step",
  total: "Total", before: "Before", after: "After",
};

const ar: MarketingStrings = {
  menu: "القائمة", closeMenu: "إغلاق القائمة", close: "إغلاق",
  previous: "السابق", next: "التالي", play: "تشغيل", pause: "إيقاف مؤقت",
  skip: "انتقل إلى المحتوى", monthly: "شهري", yearly: "سنوي",
  perMonth: "في الشهر", perYear: "في السنة", mostChosen: "الأكثر اختيارًا",
  required: "مطلوب", sent: "شكرًا لك. استلمنا طلبك.",
  dismiss: "تجاهل", breadcrumb: "مسار التصفح", pages: "الصفحات",
  page: "صفحة", slide: "شريحة", of: "من", zoom: "عرض أكبر",
  compare: "قارن بين قبل وبعد", accept: "موافق", decline: "رفض",
  days: "أيام", hours: "ساعات", minutes: "دقائق", seconds: "ثوانٍ",
  ends: "ينتهي العرض بعد", language: "اللغة", included: "مشمول",
  notIncluded: "غير مشمول", stepOf: "الخطوة", total: "المجموع",
  before: "قبل", after: "بعد",
};

export const MARKETING_STRINGS: Record<MarketingLang, MarketingStrings> = {
  en, ar,
};

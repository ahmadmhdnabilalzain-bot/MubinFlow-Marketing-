// The panel's words, English and Modern Standard Arabic. A missing
// key is a test failure (tests/editor.test.ts), not a silent blank.
export type MarketingEditorLang = "en" | "ar";
export const MARKETING_EDITOR_LANGS: readonly MarketingEditorLang[] = [
  "en", "ar"];

export const MARKETING_EDITOR_WORDS: Record<MarketingEditorLang,
  Record<string, string>> = {
  en: {
    title: "Live editor", preset: "Effect", language: "Language",
    section: "Edit as a page section", panel: "Settings",
    preview: "Live preview", exported: "Goes into the export",
    previewOnly: "Preview only", copy: "Copy export", copied: "Copied",
    export: "Export", code: "Exported code", reset: "Reset",
    on: "On", off: "Off",
    colour: "Colour", scrollRate: "Scroll rate", maxDpr: "Sharpness",
    budget: "Slow-device guard", atlas: "Card pictures",
    titleText: "Headline", lead: "Lead line", layout: "Layout",
    dark: "Dark page", paused: "Pause preview", time: "Time (seconds)",
    pointerX: "Pointer, across", pointerY: "Pointer, up",
    band: "Band", side: "Side", full: "Full",
    size: "Size", noWebgl: "This browser cannot draw the preview."
  },
  ar: {
    title: "المحرر المباشر", preset: "التأثير", language: "اللغة",
    section: "التحرير كقسم في الصفحة", panel: "الإعدادات",
    preview: "معاينة مباشرة", exported: "يدخل في التصدير",
    previewOnly: "للمعاينة فقط", copy: "نسخ التصدير",
    copied: "تم النسخ", export: "تصدير", code: "الشيفرة المصدّرة",
    reset: "إعادة الضبط", on: "مفعّل", off: "معطّل",
    colour: "اللون", scrollRate: "معدل التمرير", maxDpr: "الحدّة",
    budget: "حماية الأجهزة البطيئة", atlas: "صور البطاقات",
    titleText: "العنوان", lead: "السطر التمهيدي", layout: "التخطيط",
    dark: "صفحة داكنة", paused: "إيقاف المعاينة مؤقتًا",
    time: "الزمن (بالثواني)", pointerX: "المؤشر، أفقيًا",
    pointerY: "المؤشر، عموديًا", band: "شريط", side: "جانبي",
    full: "كامل", size: "الحجم",
    noWebgl: "لا يستطيع هذا المتصفح رسم المعاينة."
  }
};

// The panel's words, English and Modern Standard Arabic. A missing
// key is a test failure (tests/editor.test.ts), not a silent blank.
import { marketingArabicOr } from "@payroll/contract";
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
    title: marketingArabicOr("site-editor-i18n.k001", "Live editor"), preset:
      marketingArabicOr("site-editor-i18n.k002", "Effect"),
      language:
      marketingArabicOr("site-editor-i18n.k003", "Language"),
    section:
      marketingArabicOr("site-editor-i18n.k004", "Edit as a page section"),
      panel:
      marketingArabicOr("site-editor-i18n.k005", "Settings"),
    preview: marketingArabicOr("site-editor-i18n.k006", "Live preview"),
      exported:
      marketingArabicOr("site-editor-i18n.k007", "Goes into the export"),
    previewOnly: marketingArabicOr("site-editor-i18n.k008", "Preview only"),
      copy:
      marketingArabicOr("site-editor-i18n.k009", "Copy export"),
    copied: marketingArabicOr("site-editor-i18n.k010", "Copied"), export:
      marketingArabicOr("site-editor-i18n.k011", "Export"),
      code:
      marketingArabicOr("site-editor-i18n.k012", "Exported code"),
    reset: marketingArabicOr("site-editor-i18n.k013", "Reset"),
      on: marketingArabicOr("site-editor-i18n.k014", "On"), off:
      marketingArabicOr("site-editor-i18n.k015", "Off"),
    colour: marketingArabicOr("site-editor-i18n.k016", "Colour"), scrollRate:
      marketingArabicOr("site-editor-i18n.k017", "Scroll rate"),
      maxDpr:
      marketingArabicOr("site-editor-i18n.k018", "Sharpness"),
    budget: marketingArabicOr("site-editor-i18n.k019", "Slow-device guard"),
      atlas:
      marketingArabicOr("site-editor-i18n.k020", "Card pictures"),
    titleText: marketingArabicOr("site-editor-i18n.k021", "Headline"), lead:
      marketingArabicOr("site-editor-i18n.k022", "Lead line"),
      layout:
      marketingArabicOr("site-editor-i18n.k023", "Layout"),
    dark: marketingArabicOr("site-editor-i18n.k024", "Dark page"), paused:
      marketingArabicOr("site-editor-i18n.k025", "Pause preview"),
    time: marketingArabicOr("site-editor-i18n.k026", "Time (seconds)"),
      pointerX:
      marketingArabicOr("site-editor-i18n.k027", "Pointer, across"),
    pointerY: marketingArabicOr("site-editor-i18n.k028", "Pointer, up"), band:
      marketingArabicOr("site-editor-i18n.k029", "Band"),
      side:
      marketingArabicOr("site-editor-i18n.k030", "Side"),
    full: marketingArabicOr("site-editor-i18n.k031", "Full"),
      size: marketingArabicOr("site-editor-i18n.k032", "Size"),
    noWebgl:
      marketingArabicOr("site-editor-i18n.k033",
        "This browser cannot draw the preview.")
  }
};

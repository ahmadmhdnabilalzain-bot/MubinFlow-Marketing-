// The panel's words, English and Modern Standard Arabic. A missing
// key is a test failure (tests/editor.test.ts), not a silent blank.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/site-editor-i18n.json";
const arIn = marketingArabicIn("site-editor-i18n", arGroup);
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
    title: arIn("k001", "Live editor"), preset: arIn("k002", "Effect"),
      language:
      arIn("k003", "Language"),
    section: arIn("k004", "Edit as a page section"), panel: arIn("k005",
      "Settings"),
    preview: arIn("k006", "Live preview"), exported: arIn("k007",
      "Goes into the export"),
    previewOnly: arIn("k008", "Preview only"), copy: arIn("k009",
      "Copy export"),
    copied: arIn("k010", "Copied"), export: arIn("k011", "Export"),
      code: arIn("k012", "Exported code"),
    reset: arIn("k013", "Reset"), on: arIn("k014", "On"), off: arIn("k015",
      "Off"),
    colour: arIn("k016", "Colour"), scrollRate: arIn("k017", "Scroll rate"),
      maxDpr:
      arIn("k018", "Sharpness"),
    budget: arIn("k019", "Slow-device guard"), atlas: arIn("k020",
      "Card pictures"),
    titleText: arIn("k021", "Headline"), lead: arIn("k022", "Lead line"),
      layout:
      arIn("k023", "Layout"),
    dark: arIn("k024", "Dark page"), paused: arIn("k025", "Pause preview"),
    time: arIn("k026", "Time (seconds)"), pointerX: arIn("k027",
      "Pointer, across"),
    pointerY: arIn("k028", "Pointer, up"), band: arIn("k029", "Band"),
      side: arIn("k030", "Side"),
    full: arIn("k031", "Full"), size: arIn("k032", "Size"),
    noWebgl: arIn("k033", "This browser cannot draw the preview.")
  }
};

// The panel's words, English and Modern Standard Arabic. A missing
// key is a test failure (tests/editor.test.ts), not a silent blank.
// The words are lines of the gated store (group `editor-words`, LEDGER
// 4me): the Arabic shows only once that group has a passing gate
// record; until then the client reads the English.
import { clientLine } from "../../../org/client-arabic/lines";

export type MarketingEditorLang = "en" | "ar";
export const MARKETING_EDITOR_LANGS: readonly MarketingEditorLang[] = [
  "en", "ar"];

const KEYS = [
  "title", "preset", "language", "section", "panel", "preview", "exported",
  "previewOnly", "copy", "copied", "export", "code", "reset", "on", "off",
  "colour", "scrollRate", "maxDpr", "budget", "atlas", "titleText", "lead",
  "layout", "dark", "paused", "time", "pointerX", "pointerY", "band",
  "side", "full", "size", "noWebgl"
] as const;

const read = (l: MarketingEditorLang): Record<string, string> =>
  Object.fromEntries(KEYS.map((k) =>
    [k, clientLine(`editor-words.${k}`)[l]]));

export const MARKETING_EDITOR_WORDS: Record<MarketingEditorLang,
  Record<string, string>> = { en: read("en"), ar: read("ar") };

/** The name of Arabic as the language picker shows it. */
export const MARKETING_EDITOR_ARABIC_NAME =
  clientLine("editor-words.langArabic").ar;

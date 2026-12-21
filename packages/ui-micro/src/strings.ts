// Built-in words the controls speak (screen-reader names). Numbers use
// the UAE locales, which keep Latin digits in Arabic.
import { clientLine, shownDir } from "../../../org/client-arabic/lines";

export type MicroLang = "en" | "ar";

const KEYS = ["on", "off", "close", "previous", "next", "page", "increase",
  "decrease", "pagination", "breadcrumb", "showPath", "cancel",
  "confirm"] as const;
type Key = typeof KEYS[number];
const read = (l: MicroLang): Record<Key, string> => Object.fromEntries(
  KEYS.map((k) => [k, clientLine(`micro-words.${k}`)[l]]),
) as Record<Key, string>;

export const MICRO_STRINGS = { en: read("en"), ar: read("ar") };

export type MicroWords = Record<Key, string>;
export const microWords = (lang: MicroLang): MicroWords =>
  MICRO_STRINGS[lang];

export const microDir = (lang: MicroLang): "ltr" | "rtl" =>
  shownDir(lang, "micro-words.on");

export const microNumber = (lang: MicroLang, n: number): string =>
  new Intl.NumberFormat(lang === "ar" ? "ar-AE" : "en-AE").format(n);

// Banner and panel wording, English and Arabic. Plain statements of
// what each choice does; no claim about any law or standard. The words
// are lines of the gated store (group `consent`, LEDGER 4me): the
// Arabic shows only once that group has a passing gate record; until
// then the visitor reads the English.
import { clientLine, shownDir } from "../../../../org/client-arabic/lines";

export interface Row { title: string; description: string }
export interface Texts {
  dir: "ltr" | "rtl";
  title: string; description: string;
  acceptAll: string; rejectAll: string; manage: string;
  prefsTitle: string; save: string; close: string; accept: string;
  rows: Record<"necessary" | "analytics" | "marketing" | "preferences",
    Row>;
}

type L = "en" | "ar";
const t = (key: string, l: L): string => clientLine(`consent.${key}`)[l];
const row = (r: string, l: L): Row => ({
  title: t(`${r}.title`, l), description: t(`${r}.description`, l) });

const build = (l: L): Texts => ({
  dir: shownDir(l, "consent.title"),
  title: t("title", l), description: t("description", l),
  acceptAll: t("acceptAll", l), rejectAll: t("rejectAll", l),
  manage: t("manage", l), prefsTitle: t("prefsTitle", l),
  save: t("save", l), close: t("close", l), accept: t("accept", l),
  rows: { necessary: row("necessary", l), analytics: row("analytics", l),
    marketing: row("marketing", l), preferences: row("preferences", l) },
});

export const EN: Texts = build("en");
export const AR: Texts = build("ar");

export const TEXTS = { en: EN, ar: AR } as const;
export type Lang = keyof typeof TEXTS;

import { getLocale, getMessages } from "next-intl/server";
import en from "../../../messages/en.json";
import { isLocale, type Locale } from "../../../i18n/config";

/** The words of the health pages (messages `health`). */
export type HealthText = Record<keyof typeof en.health, string>;

/** Fills `{n}` style holes. */
export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

/** The words and the locale of this request. */
export async function words(): Promise<{ t: HealthText; locale: Locale }> {
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const m = await getMessages() as { health: HealthText };
  return { t: m.health, locale };
}

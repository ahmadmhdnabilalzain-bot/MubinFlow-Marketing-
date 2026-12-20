// The web app manifest and the service worker's address. Names in both
// languages; icons are drawn by scripts/make-icons.ts into public/.
import type { Locale } from "../i18n/config";
import { dirOf } from "../i18n/config";
import { withBase } from "./base-path";

export const THEME = "#0b6e63";
export const BACKGROUND = "#fbfaf7";
export const NAMES: Record<Locale, string> = {
  en: "MubinFlow - Marketing", ar: "مبين فلو - التسويق" };
export const SHORT: Record<Locale, string> = {
  en: "MubinFlow", ar: "مبين فلو" };

export function manifestFor(locale: Locale, base?: string) {
  const w = (p: string) => withBase(p, base);
  const icon = (n: number, purpose: "any" | "maskable",
    file = `icon-${n}`) => ({
    src: w(`/icons/${file}.png`), sizes: `${n}x${n}`,
    type: "image/png", purpose });
  return {
    id: w("/start"), name: NAMES[locale], short_name: SHORT[locale],
    lang: locale, dir: dirOf(locale), start_url: w("/start"),
    scope: w("/"), display: "standalone" as const,
    theme_color: THEME, background_color: BACKGROUND,
    icons: [icon(192, "any"), icon(512, "any"),
      icon(512, "maskable", "maskable-512")],
  };
}

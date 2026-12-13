// `?lang=ar` chooses the language for this request and later ones.
import { isLocale, LOCALE_COOKIE, type Locale } from "../i18n/config";

/** The language the address asks for, if it names a known one. */
export function langOf(url: URL): Locale | null {
  const v = url.searchParams.get("lang");
  return isLocale(v) ? v : null;
}

/** A cookie header with the language cookie set to `locale`. */
export function withLocaleCookie(header: string | null,
  locale: Locale): string {
  const kept = (header ?? "").split(";").map((s) => s.trim())
    .filter((s) => s !== "" && !s.startsWith(`${LOCALE_COOKIE}=`));
  return [...kept, `${LOCALE_COOKIE}=${locale}`].join("; ");
}

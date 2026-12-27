import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { servedArabic } from "./arabic-gate";
import { withSharedLines } from "./shared-lines";
import {
  DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, TIME_ZONE,
} from "./config";

export default getRequestConfig(async () => {
  const jar = await cookies();
  const c = jar.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(c) ? c : DEFAULT_LOCALE;
  const loaded = withSharedLines((await import(
    `../messages/${locale}.json`)).default, locale);
  const messages = locale === "ar"
    ? servedArabic(loaded, withSharedLines(
      (await import("../messages/en.json")).default, "en"))
    : loaded;
  return { locale, messages, timeZone: TIME_ZONE,
    formats: { dateTime: { hour: { dateStyle: "medium",
      timeStyle: "short" } } },
    now: new Date(), getMessageFallback: ({ key }) => key };
});

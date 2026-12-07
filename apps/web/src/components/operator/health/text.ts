import { getLocale } from "next-intl/server";
import { isLocale, type Locale } from "../../../i18n/config";
import { healthText, type HealthText } from "../../../lib/health-text";

/** The words and the locale of this request. */
export async function words(): Promise<{ t: HealthText; locale: Locale }> {
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  return { t: healthText(locale), locale };
}

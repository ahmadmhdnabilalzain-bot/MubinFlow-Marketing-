// Numbers, dates and money in the reader's form (Gulf time).
import { intlTag, TIME_ZONE, type Locale } from "../i18n/config";

export function dateTime(l: Locale, iso: string | undefined): string {
  if (!iso) return "–";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  return new Intl.DateTimeFormat(intlTag(l), { dateStyle: "medium",
    timeStyle: "short", timeZone: TIME_ZONE }).format(t);
}

export function day(l: Locale, iso: string | undefined): string {
  if (!iso) return "–";
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(t)) return iso;
  return new Intl.DateTimeFormat(intlTag(l), { dateStyle: "medium",
    timeZone: TIME_ZONE }).format(t);
}

export const num = (l: Locale, n: number, max = 2): string =>
  new Intl.NumberFormat(intlTag(l), { maximumFractionDigits: max })
    .format(n);

export const usd = (l: Locale, micros: number): string =>
  new Intl.NumberFormat(intlTag(l), { style: "currency",
    currency: "USD", minimumFractionDigits: 2,
    maximumFractionDigits: 4 }).format(micros / 1_000_000);

export const aed = (l: Locale, amount: number): string =>
  new Intl.NumberFormat(intlTag(l), { style: "currency",
    currency: "AED" }).format(amount);

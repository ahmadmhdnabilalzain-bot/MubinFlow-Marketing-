// Numbers, dates and money in the reader's form (Gulf time).
import { intlTag, TIME_ZONE, type Locale } from "../i18n/config";

/** Arabic dates name the month; English stays short. */
const dates = (l: Locale) => l === "ar" ? "long" : "medium";

/** A date read inside Arabic text keeps its own order: an isolate, so
 * the comma and the time never jump to the wrong end of the line. */
const alone = (l: Locale, s: string) => l === "ar" ? `\u2068${s}\u2069` : s;

export function dateTime(l: Locale, iso: string | undefined): string {
  if (!iso) return "–";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  return alone(l, new Intl.DateTimeFormat(intlTag(l), { dateStyle: dates(l),
    timeStyle: "short", timeZone: TIME_ZONE }).format(t));
}

export function day(l: Locale, iso: string | undefined): string {
  if (!iso) return "–";
  const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(t)) return iso;
  return alone(l, new Intl.DateTimeFormat(intlTag(l), { dateStyle: dates(l),
    timeZone: TIME_ZONE }).format(t));
}

/** The dot between two parts of one line, never alone at a line's
 * start or end: non-breaking on both sides. */
export const DOT = "\u00a0·\u00a0";

/** A span of days, read in the reader's direction: an Arabic range
 * runs right to left, whatever the element around it says. */
export function range(l: Locale, start: string, end: string): string {
  const a = day(l, start), b = day(l, end);
  return l === "ar" ? `\u2067${a}\u00a0←\u00a0${b}\u2069`
    : `${a}\u00a0→\u00a0${b}`;
}

export const num = (l: Locale, n: number, max = 2): string =>
  new Intl.NumberFormat(intlTag(l), { maximumFractionDigits: max })
    .format(n);

export const usd = (l: Locale, micros: number): string =>
  new Intl.NumberFormat(intlTag(l), { style: "currency",
    currency: "USD", minimumFractionDigits: 2,
    maximumFractionDigits: 4 }).format(micros / 1_000_000);

/** Dirham as "AED" and the figure, the same in both languages (no
 * dotted Arabic abbreviation, so no stray full stop). Mark for 4cx:
 * the attested Gulf form is the letters AED beside the figure. */
export const amount2 = (l: Locale, amount: number): string =>
  new Intl.NumberFormat(intlTag(l), { minimumFractionDigits: 2,
    maximumFractionDigits: 2 }).format(amount);

export const aed = (l: Locale, amount: number): string =>
  `AED ${amount2(l, amount)}`;

/** A share as a percent: 0.1234 is "12%" (0.1234 with digits 1 is
 * "12.3%"). Never a raw float; Arabic readers get Arabic percent. */
export const pct = (l: Locale, ratio: number, digits = 0): string =>
  new Intl.NumberFormat(intlTag(l), { style: "percent",
    minimumFractionDigits: digits, maximumFractionDigits: digits })
    .format(ratio);

/** Dirham from fils, in the same form as `aed`. */
export const aedFils = (l: Locale, fils: number): string =>
  aed(l, fils / 100);

/** A count or reading: whole, grouped, never more than `max` places.
 * Large figures read short ("12.4K") only when `short` is set. */
export const count = (l: Locale, n: number, short = false): string =>
  new Intl.NumberFormat(intlTag(l), short ? { notation: "compact",
    maximumFractionDigits: 1 } : { maximumFractionDigits: 0 }).format(n);

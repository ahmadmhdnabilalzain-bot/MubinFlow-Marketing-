// Money as Meta counts it: whole minor units of the account's own
// currency. The offset of each currency is the one the page shows.
// Page: https://developers.facebook.com/docs/marketing-api/currencies
// (read 2026-12-07; it shows no date). A currency not in the table
// is refused: nothing is assumed.
const ONE = new Set(["CLP", "COP", "CRC", "HUF", "ISK", "IDR", "JPY",
  "KRW", "PYG", "TWD", "VND"]);
const HUNDRED = new Set(["DZD", "ARS", "AUD", "BHD", "BDT", "BOB", "BGN",
  "BRL", "GBP", "CAD", "CNY", "HRK", "CZK", "DKK", "EGP", "EUR", "GTQ",
  "HNL", "HKD", "INR", "ILS", "JOD", "KES", "LVL", "LTL", "MOP", "MYR",
  "MXN", "NZD", "NIO", "NGN", "NOK", "PKR", "PEN", "PHP", "PLN", "QAR",
  "RON", "RUB", "SAR", "RSD", "SGD", "SKK", "ZAR", "SEK", "CHF", "THB",
  "TRY", "AED", "UAH", "USD", "UYU", "VEF", "VES"]);

/** How many minor units make one unit of the currency. */
export const offsetOf = (cur: unknown): 1 | 100 | undefined =>
  typeof cur !== "string" ? undefined : ONE.has(cur) ? 1
    : HUNDRED.has(cur) ? 100 : undefined;

/** Contract money (`1234.50`) to minor units; undefined when the
 * currency is unknown or the amount does not fit its smallest unit. */
export function toMinor(money: string, cur: unknown): number | undefined {
  const off = offsetOf(cur);
  if (!off || !/^\d{1,9}\.\d{2}$/.test(money)) return undefined;
  const cents = Number(money.replace(".", ""));
  if (off === 100) return cents;
  return cents % 100 === 0 ? cents / 100 : undefined;
}

/** Minor units (a numeric string or number) to contract money. */
export function fromMinor(minor: unknown, cur: unknown): string | undefined {
  const off = offsetOf(cur);
  const n = typeof minor === "number" ? minor : Number(minor);
  if (!off || !Number.isSafeInteger(n) || n < 0 || n > 99_999_999_999) {
    return undefined;
  }
  const cents = off === 100 ? n : n * 100;
  const s = String(cents).padStart(3, "0");
  return `${s.slice(0, -2)}.${s.slice(-2)}`;
}

/** Money as cents, for comparing two amounts of one currency. */
export const cents = (money: string): number =>
  Number(money.replace(".", ""));

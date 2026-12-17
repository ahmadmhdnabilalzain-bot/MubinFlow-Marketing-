import type {
  MarketingRate,
  MarketingUsdMicros,
} from "@payroll/contract";

const MONEY = /^\d{1,9}\.\d{2}$/;
const RATE = /^(\d{1,9})(?:\.(\d{1,8}))?$/;
const SCALE = 100_000_000n;
const HALF_UP_DIVISOR = 1_000_000n * SCALE;

/** The most fils a `Money` string can hold: 999999999.99. */
export const MARKETING_MAX_FILS = 99_999_999_999;
const MAX_FILS_BIG = BigInt(MARKETING_MAX_FILS);

/** Whole fils of a `Money` string, or null when it is not money. */
export function marketingMoneyToFils(money: string): number | null {
  if (!MONEY.test(money)) return null;
  return Number(money.replace(".", ""));
}

/** The `Money` string of whole fils, or null when it cannot be one. */
export function marketingFilsToMoney(fils: number): string | null {
  if (!Number.isSafeInteger(fils) || fils < 0 || fils > MARKETING_MAX_FILS) {
    return null;
  }
  const whole = Math.floor(fils / 100);
  const part = String(fils % 100).padStart(2, "0");
  return `${whole}.${part}`;
}

/** A signed amount of whole fils such as "-3.05", or null if too big. */
export function marketingSignedMoney(fils: number): string | null {
  if (!Number.isSafeInteger(fils)) return null;
  const text = marketingFilsToMoney(Math.abs(fils));
  return text === null ? null : fils < 0 ? `-${text}` : text;
}

/** The rate's decimal scaled by 10^8, or null when it is not a rate. */
export function marketingRateScaled(rate: MarketingRate): bigint | null {
  const m = RATE.exec(rate.aedPerUsd);
  if (!m) return null;
  const [, int = "0", frac = ""] = m;
  const scaled = BigInt(int) * SCALE + BigInt(frac.padEnd(8, "0"));
  return scaled > 0n ? scaled : null;
}

/** Fils for a provider cost, half up, in one step: a cost, never a
 * price (4ml). Null when the input is not a whole number or the result
 * is too big. */
export function marketingUsdToFils(
  micros: MarketingUsdMicros, rate: bigint,
): number | null {
  if (!Number.isSafeInteger(micros) || micros < 0) return null;
  const num = BigInt(micros) * rate * 100n;
  const fils = (num * 2n + HALF_UP_DIVISOR) / (2n * HALF_UP_DIVISOR);
  return fils > MAX_FILS_BIG ? null : Number(fils);
}

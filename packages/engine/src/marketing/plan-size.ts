import type {
  MarketingRate,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a money computation of this file refused. */
export const MARKETING_PLAN_SIZE_CODES = [
  "bad-money", "bad-multiplier", "bad-rate", "bad-estimate", "too-large",
] as const;
export type MarketingPlanSizeCode =
  (typeof MARKETING_PLAN_SIZE_CODES)[number];
type Refused = MarketingRefusal<MarketingPlanSizeCode>;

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

/** Fils for provider cost times a whole factor, half up, in one step;
 * null when an input is not a whole number or the result is too big. */
export function marketingUsdToFils(
  micros: MarketingUsdMicros, rate: bigint, factor = 1,
): number | null {
  if (!Number.isSafeInteger(micros) || micros < 0) return null;
  if (!Number.isSafeInteger(factor) || factor < 0) return null;
  const num = BigInt(micros) * BigInt(factor) * rate * 100n;
  const fils = (num * 2n + HALF_UP_DIVISOR) / (2n * HALF_UP_DIVISOR);
  return fils > MAX_FILS_BIG ? null : Number(fils);
}

/** A whole number of at least one, as a multiplier must be. */
export const marketingIsMultiplier = (n: number): boolean =>
  Number.isSafeInteger(n) && n >= 1;

/** One piece of a plan, by its estimate in millionths of a dollar. */
export type MarketingPlanPiece = {
  id: string;
  estimate: MarketingUsdMicros;
};

type Terms = { multiplier: number; rate: MarketingRate };
type Setup = { rate: bigint; multiplier: number };

function setup(t: Terms): Setup | Refused {
  if (!marketingIsMultiplier(t.multiplier)) {
    return marketingRefuse("bad-multiplier",
      "The multiplier must be a whole number of at least one.");
  }
  const rate = marketingRateScaled(t.rate);
  if (rate === null) {
    return marketingRefuse("bad-rate",
      "The exchange rate must be a decimal above zero.");
  }
  return { rate, multiplier: t.multiplier };
}

const isRefusal = (x: Setup | Refused): x is Refused => "ok" in x;
const validEstimate = (n: number) => Number.isSafeInteger(n) && n >= 0;

const tooLarge = (): Refused => marketingRefuse("too-large",
  "An amount is too large to be money.");

/** Each piece's price in fils (estimate times the multiplier), and their
 * sum; null when a price or the sum is too large. */
function priceAll(pieces: readonly MarketingPlanPiece[], s: Setup):
  { each: number[]; sum: number } | null {
  const each: number[] = [];
  let sum = 0;
  for (const p of pieces) {
    const v = marketingUsdToFils(p.estimate, s.rate, s.multiplier);
    if (v === null || sum + v > MARKETING_MAX_FILS) return null;
    each.push(v);
    sum += v;
  }
  return { each, sum };
}

/** The price of added pieces (a top-up): the sum of each one's price. */
export function marketingTopUpPrice(input: Terms & {
  pieces: readonly MarketingPlanPiece[];
}): { ok: true; priceFils: number; price: string; perPiece: number[] }
  | Refused {
  const s = setup(input);
  if (isRefusal(s)) return s;
  if (!input.pieces.every((p) => validEstimate(p.estimate))) {
    return marketingRefuse("bad-estimate",
      "Every estimate must be a whole number of millionths, not below 0.");
  }
  const all = priceAll(input.pieces, s);
  if (!all) return tooLarge();
  return { ok: true, priceFils: all.sum,
    price: marketingFilsToMoney(all.sum)!, perPiece: all.each };
}

/** Whether a plan's pieces fit the budget; what does not, last first. */
export function marketingPlanFits(input: Terms & {
  budget: string;
  pieces: readonly MarketingPlanPiece[];
}): { ok: true; fits: boolean; sumFils: number; sum: string;
  remainingFils: number; remaining: string; doNotFit: string[] }
  | Refused {
  const budget = marketingMoneyToFils(input.budget);
  if (budget === null) {
    return marketingRefuse("bad-money", "The budget is not an amount.");
  }
  const priced = marketingTopUpPrice(input);
  if (!priced.ok) return priced;
  const sumFils = priced.priceFils;
  let kept = sumFils;
  const doNotFit: string[] = [];
  for (let i = input.pieces.length - 1; i >= 0 && kept > budget; i--) {
    kept -= priced.perPiece[i]!;
    doNotFit.push(input.pieces[i]!.id);
  }
  const remainingFils = Math.max(0, budget - sumFils);
  return { ok: true, fits: sumFils <= budget, sumFils,
    sum: marketingFilsToMoney(sumFils)!, remainingFils,
    remaining: marketingFilsToMoney(remainingFils)!, doNotFit };
}

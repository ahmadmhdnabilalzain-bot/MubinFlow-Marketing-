import type {
  MarketingRate,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a money computation of this file refused. */
export const MARKETING_PLAN_SIZE_CODES = [
  "bad-money", "bad-multiplier", "bad-rate", "bad-estimate",
] as const;
export type MarketingPlanSizeCode =
  (typeof MARKETING_PLAN_SIZE_CODES)[number];
type Refused = MarketingRefusal<MarketingPlanSizeCode>;

const MONEY = /^\d{1,9}\.\d{2}$/;
const RATE = /^(\d{1,9})(?:\.(\d{1,8}))?$/;
const SCALE = 100_000_000n;
const HALF_UP_DIVISOR = 1_000_000n * SCALE;

/** Whole fils of a `Money` string, or null when it is not money. */
export function marketingMoneyToFils(money: string): number | null {
  if (!MONEY.test(money)) return null;
  return Number(money.replace(".", ""));
}

/** The `Money` string of whole fils (not below zero). */
export function marketingFilsToMoney(fils: number): string {
  const whole = Math.floor(fils / 100);
  const part = String(fils % 100).padStart(2, "0");
  return `${whole}.${part}`;
}

/** A signed dirham amount of whole fils, such as "-3.05". */
export function marketingSignedMoney(fils: number): string {
  const text = marketingFilsToMoney(Math.abs(fils));
  return fils < 0 ? `-${text}` : text;
}

/** The rate's decimal scaled by 10^8, or null when it is not a rate. */
export function marketingRateScaled(rate: MarketingRate): bigint | null {
  const m = RATE.exec(rate.aedPerUsd);
  if (!m) return null;
  const scaled = BigInt(m[1]!) * SCALE +
    BigInt((m[2] ?? "").padEnd(8, "0"));
  return scaled > 0n ? scaled : null;
}

/** Fils for provider cost times a whole factor, half up, in one step. */
export function marketingUsdToFils(
  micros: MarketingUsdMicros, rate: bigint, factor = 1,
): number {
  const num = BigInt(micros) * BigInt(factor) * rate * 100n;
  return Number((num * 2n + HALF_UP_DIVISOR) / (2n * HALF_UP_DIVISOR));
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

/** The price in fils of one piece: its estimate times the multiplier. */
function priceOf(p: MarketingPlanPiece, s: Setup): number {
  return marketingUsdToFils(p.estimate, s.rate, s.multiplier);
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
  const perPiece = input.pieces.map((p) => priceOf(p, s));
  const priceFils = perPiece.reduce((a, b) => a + b, 0);
  return { ok: true, priceFils, price: marketingFilsToMoney(priceFils),
    perPiece };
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
    sum: marketingFilsToMoney(sumFils), remainingFils,
    remaining: marketingFilsToMoney(remainingFils), doNotFit };
}

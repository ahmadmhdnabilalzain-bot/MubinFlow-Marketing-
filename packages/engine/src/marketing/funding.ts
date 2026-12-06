import type { MarketingUsdMicros } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a funding figure could not be worked out. */
export const MARKETING_FUNDING_CODES = [
  "bad-attempts", "bad-amount",
] as const;
export type MarketingFundingCode = (typeof MARKETING_FUNDING_CODES)[number];

/** One reserved step's estimate, and the provider that will bill it. */
export type MarketingFundingLine = {
  provider: string;
  estimate: MarketingUsdMicros;
};

/** What one provider's balance must hold, against the balance given. */
export type MarketingFundingNeed = {
  provider: string;
  estimated: number;
  secondAttemptRoom: number;
  mustHold: number;
  balance: number | null;
  short: number;
};

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** What each provider's balance must hold: a figure, never an order. */
export function marketingFundingNeed(input: {
  lines: readonly MarketingFundingLine[];
  balances: readonly { provider: string; balance: MarketingUsdMicros }[];
  attemptsPerStep: number;
}): { ok: true; providers: MarketingFundingNeed[] }
  | MarketingRefusal<MarketingFundingCode> {
  if (!Number.isSafeInteger(input.attemptsPerStep)
    || input.attemptsPerStep < 1) {
    return marketingRefuse("bad-attempts",
      "Attempts per step must be a whole number of at least one.");
  }
  const amounts = [...input.lines.map((l) => l.estimate),
    ...input.balances.map((b) => b.balance)];
  if (!amounts.every(whole)) {
    return marketingRefuse("bad-amount",
      "Every amount must be a whole number of millionths.");
  }
  const sums = new Map<string, number>();
  for (const l of input.lines) {
    sums.set(l.provider, (sums.get(l.provider) ?? 0) + l.estimate);
  }
  const providers = [...sums.keys()].sort().map((provider) => {
    const estimated = sums.get(provider)!;
    const secondAttemptRoom = estimated * (input.attemptsPerStep - 1);
    const mustHold = estimated + secondAttemptRoom;
    const held = input.balances.filter((b) => b.provider === provider);
    const balance = held.length
      ? held.reduce((a, b) => a + b.balance, 0) : null;
    return { provider, estimated, secondAttemptRoom, mustHold, balance,
      short: Math.max(0, mustHold - (balance ?? 0)) };
  });
  return { ok: true, providers };
}

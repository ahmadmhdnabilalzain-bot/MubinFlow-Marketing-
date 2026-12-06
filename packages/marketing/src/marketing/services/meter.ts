// The meter: what every paid call actually cost, a piece's ledger,
// its settlement, the month's position and the funding advice. It
// holds no rule of its own: every sum and every decision is the
// engine's. It never calls a media provider.
import {
  marketingRecordCost, type MarketingCostInput,
} from "./meter-cost";
import {
  marketingMayStep, marketingSettlePiece, type MarketingAttemptInput,
} from "./meter-ledger";
import {
  marketingAdviseFunding, marketingPositionOf, type MarketingBalance,
} from "./meter-position";
import type {
  MarketingMeterPorts, MarketingSettingsReader,
} from "./meter-types";

export * from "./meter-types";
export type {
  MarketingAttemptInput, MarketingBalance, MarketingCostInput,
};

/** Makes the meter over the ports it needs. */
export function marketingMeter(
  ports: MarketingMeterPorts, settings: MarketingSettingsReader,
) {
  return {
    /** Records a cost for a client: once for each source. */
    recordCost: (i: MarketingCostInput) => marketingRecordCost(ports, i),
    /** Says whether a step may be attempted; stores no job. */
    mayAttempt: (i: MarketingAttemptInput) =>
      marketingMayStep(ports, settings, i),
    /** Settles a piece whose last job is accepted, or that is dropped. */
    settle: (i: { client: string; piece: string }) =>
      marketingSettlePiece(ports, i),
    /** The month's budget charged, spent, reserved and left. */
    position: (i: { client: string; period: string }) =>
      marketingPositionOf(ports, i),
    /** Advice on what each provider's balance must hold. */
    adviseFunding: (i: { client: string; period: string;
      balances: MarketingBalance[] }) =>
      marketingAdviseFunding(ports, settings, i),
  };
}

/** The meter. */
export type MarketingMeter = ReturnType<typeof marketingMeter>;

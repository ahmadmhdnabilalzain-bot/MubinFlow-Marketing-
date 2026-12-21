// The meter: what every paid call actually cost, a piece's ledger,
// its settlement, the month's position and the funding advice. It
// holds no rule of its own: every sum and every decision is the
// engine's. It never calls a media provider.
import {
  marketingRecordCost, type MarketingCostInput,
} from "./meter-cost";
import {
  marketingMayStep, marketingSettlePiece, marketingStartStep,
  marketingStartStepIn,
  type MarketingAttemptInput,
} from "./meter-ledger";
import {
  marketingAdviseFunding, marketingPositionOf, type MarketingBalance,
} from "./meter-position";
import type { MarketingStoreOps } from "../ports";
import { marketingSafely, marketingRefuseInternal } from "./common";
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
  const guard = <I, R extends { ok: boolean }>(f: (i: I) => Promise<R>) =>
    (i: I) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** Records a cost for a client: once for each source. */
    recordCost: guard((i: unknown) => marketingRecordCost(ports, i)),
    /** Says whether a step may be attempted; stores no job. */
    mayAttempt: guard((i: unknown) => marketingMayStep(ports, settings, i)),
    /** Checks a step and creates its job in one write. */
    startAttempt: guard((i: unknown) =>
      marketingStartStep(ports, settings, i)),
    /** The same, inside a transaction the caller holds: the caller's
     * own checks and the attempt count then commit together. */
    startAttemptIn: (ops: MarketingStoreOps, i: unknown) =>
      marketingSafely(() => marketingStartStepIn(ops, settings, i),
        marketingRefuseInternal),
    /** Settles a piece whose last job is accepted, or that is dropped. */
    settle: guard((i: unknown) => marketingSettlePiece(ports, i)),
    /** The month's budget charged, spent, reserved, owed and left. */
    position: guard((i: unknown) => marketingPositionOf(ports, i)),
    /** Advice on what each provider's balance must hold. */
    adviseFunding: guard((i: unknown) =>
      marketingAdviseFunding(ports, settings, i)),
  };
}

/** The meter. */
export type MarketingMeter = ReturnType<typeof marketingMeter>;

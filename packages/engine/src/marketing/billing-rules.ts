import { marketingPeriodShift } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** The states of a piece that hold the client's money in reserve. */
export const MARKETING_OPEN_PIECE_STATES = [
  "reserved", "in-production", "ready", "approved", "scheduled",
  "published",
] as const;

/** How the month sees a piece: held in reserve (`open`), delivered and
 * paid for (`delivered`), or dropped and owed back (`dropped`). A piece
 * settled with no accepted job delivered nothing, so it is dropped. */
export function marketingPieceClass(input: {
  state: string; settled: boolean; accepted: boolean;
}): "open" | "delivered" | "dropped" | "none" {
  if (input.state === "dropped") return "dropped";
  if (input.settled) return input.accepted ? "delivered" : "dropped";
  return (MARKETING_OPEN_PIECE_STATES as readonly string[])
    .includes(input.state) ? "open" : "none";
}

/** Whether a charge in this state counts as money charged. */
export function marketingChargeCounts(state: string): boolean {
  return state === "succeeded";
}

/** A plan is in force once it is approved and its charge is paid, or
 * when there was nothing to charge. */
export function marketingPlanInForce(input: {
  approved: boolean; chargeState?: string | undefined;
  nothingToCharge: boolean;
}): boolean {
  if (!input.approved) return false;
  return input.nothingToCharge || marketingChargeCounts(
    input.chargeState ?? "");
}

/** What a claim already held for an attempt means to a new asker. */
export type MarketingClaimVerdict =
  "new" | "next" | "resume" | "done" | "busy";

/** Judges the claim found for an attempt: none, a failed one (the next
 * attempt is free), one of the same approval (resume it, or it is
 * done), or one of another approval (busy). */
export function marketingClaimVerdict(input: {
  held: { state: string; approval: string } | null; approval: string;
}): MarketingClaimVerdict {
  const h = input.held;
  if (!h) return "new";
  if (h.state === "failed") return "next";
  if (h.approval !== input.approval) return "busy";
  return marketingChargeCounts(h.state) ? "done" : "resume";
}

/** The event kinds a provider signs. */
export type MarketingEventKind = "charge.succeeded" | "charge.failed"
  | "charge.refunded" | "dispute.opened" | "dispute.closed";

/** What an event does to a stored charge. */
export type MarketingEventEffect = {
  effect: "none" | "succeeded" | "failed" | "noticed" | "mismatch";
  notice: string | null; next: "succeeded" | "failed" | null;
};
const NONE: MarketingEventEffect = { effect: "none", notice: null,
  next: null };
const say = (notice: string): MarketingEventEffect => ({
  effect: "noticed", notice, next: null });

/** The table from a provider event to its effect. The stored charge is
 * the truth: an amount that differs is a notice, never a change; a
 * pending charge becomes paid only when the provider says so too. */
export function marketingEventEffect(input: {
  kind: MarketingEventKind; stored: string; provider: string | null;
  sameAmount: boolean;
}): MarketingEventEffect {
  const { kind, stored } = input;
  if (!input.sameAmount) {
    return { effect: "mismatch", notice: "amount-mismatch", next: null };
  }
  if (kind === "dispute.opened") return say("charge-disputed");
  if (kind === "dispute.closed") return NONE;
  if (kind === "charge.succeeded") {
    if (stored === "pending" && input.provider === "succeeded") {
      return { effect: "succeeded", notice: null, next: "succeeded" };
    }
    return marketingChargeCounts(stored) ? NONE : say("charge-disagrees");
  }
  if (kind === "charge.failed") {
    if (stored === "pending") {
      return { effect: "failed", notice: null, next: "failed" };
    }
    return stored === "failed" ? NONE : say("charge-disagrees");
  }
  // A reversal the provider itself reports: a fact we note, never an
  // act of ours (LEDGER 4no).
  return say("reversed-by-provider");
}

/** The period after one: the same number of days, starting the day
 * after this one ends. The client approves it; nothing renews by
 * itself (LEDGER 4nr). */
export function marketingNextPeriod(period: string):
  { ok: true; period: string } | MarketingRefusal<"bad-period"> {
  const next = marketingPeriodShift(period, 1);
  return next === null ? marketingRefuse("bad-period", "Not a period.")
    : { ok: true, period: next };
}

/** Whether the renewal notice is due: the stated days have come. */
export function marketingRenewalDue(input: {
  daysLeft: number; daysBefore: number;
}): boolean {
  return Number.isInteger(input.daysLeft)
    && Number.isInteger(input.daysBefore) && input.daysBefore >= 0
    && input.daysLeft <= input.daysBefore;
}

/** Whether a claim the provider knows nothing of is old enough to be
 * given up: nothing was charged under it, and its call is long over. */
export function marketingClaimAbandoned(input: {
  claimedAt: string; now: string; minutes: number;
}): boolean {
  const age = Date.parse(input.now) - Date.parse(input.claimedAt);
  return Number.isFinite(age) && Number.isFinite(input.minutes)
    && age >= input.minutes * 60_000;
}

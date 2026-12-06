import { marketingInvoiceNumberParse } from "@payroll/contract";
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
  return state === "succeeded" || state === "refunded";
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
  return stored === "refunded" ? NONE : say("refund-outside");
}

/** The period after one (YYYY-MM). */
export function marketingNextPeriod(period: string):
  { ok: true; period: string } | MarketingRefusal<"bad-period"> {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period);
  if (!m) return marketingRefuse("bad-period", "Not a period.");
  const y = Number(m[1]), mo = Number(m[2]);
  const next = mo === 12 ? `${y + 1}-01`
    : `${y}-${String(mo + 1).padStart(2, "0")}`;
  return { ok: true, period: next };
}

/** Whether the renewal notice is due: the stated days have come. */
export function marketingRenewalDue(input: {
  daysLeft: number; daysBefore: number;
}): boolean {
  return Number.isInteger(input.daysLeft)
    && Number.isInteger(input.daysBefore) && input.daysBefore >= 0
    && input.daysLeft <= input.daysBefore;
}

/** The running part of the next invoice number for an issuer and a
 * year: one above the highest among the numbers shown, which are read
 * back with the contract's own function. */
export function marketingNextInvoiceSeq(input: {
  shown: readonly string[]; issuer: string; year: number;
}): number {
  let top = 0;
  for (const text of input.shown) {
    const n = marketingInvoiceNumberParse(text);
    if (n && n.issuer === input.issuer && n.year === input.year) {
      top = Math.max(top, n.number);
    }
  }
  return top + 1;
}

/** Where a claim stands, read from its provider reference: `running`
 * (the call that made it is at the provider), `resumable` (that call
 * got no answer: the same approval may ask again with the same key) or
 * `answered` (the provider gave a reference of its own). */
export function marketingClaimMark(input: {
  chargeId: string; providerRef: string;
}): "running" | "resumable" | "answered" {
  if (input.providerRef === input.chargeId) return "running";
  return input.providerRef === `timeout-${input.chargeId}`
    ? "resumable" : "answered";
}

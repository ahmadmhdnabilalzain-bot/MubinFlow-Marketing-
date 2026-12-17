// Payment held, not taken (LEDGER 4nq): a hosted page that only
// authorises, then a capture when a creator accepts, or a release when
// none does. A release lets the hold go; the card is never debited, so
// it is not a refund (4no stands, with no exception). A provider that
// cannot hold has no `hold` on its port, and the request is refused.
import type { Fils } from "./money";
import type { CheckoutInput, PayCode } from "./pay";
import { refuse, type R } from "./result";

export type MarketingHoldCode = PayCode | "not-held" | "too-long";

/** What a verified call-back says of a held request. */
export type MarketingHoldEvent = {
  id: string; kind: "held" | "failed" | "expired"; session: string;
  client: string; request: string; amount: Fils; currency: string;
  /** The provider's own reference for the hold, for capture and release. */
  ref: string;
};

export type MarketingHoldRef = {
  ref: string; amount: Fils; idempotencyKey: string;
};

export interface MarketingHoldPort {
  /** Days a hold lasts at the provider; a deadline must end sooner. */
  windowDays: number;
  /** A hosted page that authorises only: nothing is debited. */
  createHold(i: CheckoutInput):
  Promise<R<{ session: string; url: string }, MarketingHoldCode>>;
  /** Checks a call-back's signature, then reads it as a hold event. */
  verifyHold(body: string, signature: string, nowMs: number):
  Promise<R<{ event: MarketingHoldEvent }, MarketingHoldCode>>;
  /** Takes the held sum, once for one key. */
  capture(i: MarketingHoldRef): Promise<R<object, MarketingHoldCode>>;
  /** Lets the hold go, once for one key. Never a refund. */
  release(i: MarketingHoldRef): Promise<R<object, MarketingHoldCode>>;
}

/** The refusal for a provider that cannot hold. */
export const marketingNoHold = (provider: string) => refuse("not-held",
  `${provider} has no hold in this product: a UGC request cannot be `
  + "posted on it, and the card is never charged then returned.");

/** The deadline must end before the hold does, with a day to spare. */
export function marketingHoldFits(deadlineDays: number, windowDays: number):
boolean {
  return Number.isInteger(deadlineDays) && deadlineDays >= 1
    && deadlineDays <= windowDays - 1;
}

/** A scripted provider that can hold, for tests and the demo. It keeps
 * what was authorised, captured and released, and refuses a second
 * capture or a release after a capture. */
export function scriptedHold(windowDays = 7) {
  const states = new Map<string, { amount: Fils;
    state: "held" | "captured" | "released" }>();
  const pages = new Map<string, string>();
  let n = 0;
  const port: MarketingHoldPort = {
    windowDays,
    async createHold(i) {
      if (i.amount <= 0) return refuse("bad-input", "Nothing to hold.");
      const had = pages.get(i.idempotencyKey);
      const session = had ?? `scripted-hold-${++n}`;
      pages.set(i.idempotencyKey, session);
      return { ok: true, session, url: `/checkout/hold/${session}` };
    },
    async verifyHold(body) {
      try {
        const e = JSON.parse(body) as MarketingHoldEvent;
        if (e.kind === "held") {
          states.set(e.ref, { amount: e.amount, state: "held" });
        }
        return { ok: true, event: e };
      } catch {
        return refuse("bad-event", "The call-back is not JSON.");
      }
    },
    async capture(i) {
      const s = states.get(i.ref);
      if (!s) return refuse("not-held", "Nothing is held under it.");
      if (s.state === "captured") return { ok: true };
      if (s.state === "released" || i.amount > s.amount) {
        return refuse("not-held", "The hold is gone or smaller.");
      }
      s.state = "captured";
      return { ok: true };
    },
    async release(i) {
      const s = states.get(i.ref);
      if (!s) return refuse("not-held", "Nothing is held under it.");
      if (s.state === "released") return { ok: true };
      if (s.state === "captured") {
        return refuse("not-held", "Taken already: nothing to release.");
      }
      s.state = "released";
      return { ok: true };
    },
  };
  return { port, states };
}

/** Days a hold lasts, by provider, from each provider's own pages. The
 * Telr pages read state no window: 7 days is the card-scheme norm for
 * an online authorisation (the Stripe page shows the same), and the
 * acquirer must confirm it before a request is posted live. */
export const MARKETING_HOLD_WINDOW_DAYS = { stripe: 7, telr: 7 } as const;

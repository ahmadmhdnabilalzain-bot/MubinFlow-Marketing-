// Payment as a port: a hosted page takes the card (no card number
// reaches the product) and a signed call-back says what happened.
// `scriptedPay` is the adapter tests and the demo use.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Fils } from "./money";
import { refuse, type R } from "./result";

export type PayCode = "not-connected" | "declined" | "timeout"
  | "bad-input" | "bad-signature" | "bad-event" | "provider-refused"
  | "not-for-us";

/** One line shown on the hosted page. */
export type PayLine = { description: string; quantity: number;
  unit: Fils };

export type CheckoutInput = {
  client: string; email: string;
  /** The id of the order paid (LEDGER 4lt, 4nr): a job or a package is
   * one order. Providers carry it as their "period". */
  period: string;
  /** One key for one period: a repeat makes no second page. */
  idempotencyKey: string; amount: Fils; lines: PayLine[];
  successUrl: string; cancelUrl: string;
};

/** What a verified call-back says. `id` is the provider's own event
 * id: the same id is the same event however often it is sent. */
export type PayEvent = {
  id: string; kind: "paid" | "failed" | "expired"; session: string;
  client: string; period: string; amount: Fils; currency: string;
  /** The provider's own invoice for a paid order, when it made one. */
  invoice?: { id: string; url?: string };
};

export interface PayPort {
  /** Present only when the provider can authorise and capture apart
   * (LEDGER 4nq). Absent: a UGC request is refused on this provider. */
  hold?: import("./hold").MarketingHoldPort;
  /** A hosted payment page for an amount. */
  create(i: CheckoutInput):
  Promise<R<{ session: string; url: string }, PayCode>>;
  /** Closes an open page so that it can take no money. Refused when it
   * cannot be closed (paid meanwhile, or no answer). */
  expire?(session: string): Promise<R<object, PayCode>>;
  /** The pages paid since a moment, asked of the provider itself, so
   * that a call-back that never came loses no payment. */
  paidSince?(sinceMs: number):
  Promise<R<{ events: PayEvent[] }, PayCode>>;
  /** Checks a call-back's signature, then reads it. `nowMs` lets the
   * adapter refuse a call-back that is too old. */
  verify(body: string, signature: string, nowMs: number):
  Promise<R<{ event: PayEvent }, PayCode>>;
}

const sign = (secret: string, body: string) =>
  createHmac("sha256", secret).update(body).digest("hex");

/** True when two hex signatures are equal, in constant time. */
export function sameSignature(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** A scripted provider. `call` makes a signed call-back as the
 * provider would send it; `pending` is what pages were made. */
export function scriptedPay(secret = "scripted-secret") {
  const made = new Map<string, { session: string; url: string }>();
  const pending = new Map<string, CheckoutInput>();
  let n = 0;
  const port: PayPort = {
    async create(i) {
      if (i.amount <= 0) return refuse("bad-input", "Nothing to pay.");
      const had = made.get(i.idempotencyKey);
      if (had) return { ok: true, ...had };
      n += 1;
      const session = `scripted-session-${n}`;
      const url = `/checkout/hosted/${session}`;
      made.set(i.idempotencyKey, { session, url });
      pending.set(session, i);
      return { ok: true, session, url };
    },
    async expire(session) {
      const page = pending.get(session);
      if (page) made.delete(page.idempotencyKey);
      pending.delete(session);
      return { ok: true };
    },
    async verify(body, signature) {
      if (!sameSignature(sign(secret, body), signature)) {
        return refuse("bad-signature", "The call-back is not signed.");
      }
      try {
        const e = JSON.parse(body) as PayEvent;
        if (typeof e.id !== "string" || typeof e.session !== "string") {
          return refuse("bad-event", "The call-back is not an event.");
        }
        return { ok: true, event: e };
      } catch {
        return refuse("bad-event", "The call-back is not JSON.");
      }
    },
  };
  const call = (e: PayEvent) => {
    const body = JSON.stringify(e);
    return { body, signature: sign(secret, body) };
  };
  return { port, call, pending };
}

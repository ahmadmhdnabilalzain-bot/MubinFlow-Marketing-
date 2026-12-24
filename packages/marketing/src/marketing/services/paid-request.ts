// The paid request (LEDGER 4no, 4ea): what the client chose and asked
// for, sealed when the card is charged and never changed after. We
// give no refund and no credit, so this record is the proof of what
// was bought: delivery is checked against it, not against the order as
// it may have been edited since. The store keeps it create-only.
import { createHash } from "node:crypto";
import {
  MarketingPaidRequest, type MarketingServiceOrder,
} from "@payroll/contract";
import { marketingOk, type MarketingAnswer, type MarketingStoreOps }
  from "../ports";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
} from "./billing-types";

type Order = MarketingServiceOrder;
type Fields = Omit<MarketingPaidRequest, "sha256">;
type Reads = Pick<MarketingStoreOps, "get">;
type A = MarketingAnswer<object, string>;

/** The hash of what was bought, over the fields in a fixed order. */
export function marketingPaidRequestHash(f: Fields): string {
  const body = JSON.stringify([f.order, f.client, f.route, f.inquiry,
    f.lines.map((l) => [l.label, l.count]), f.price, f.charge,
    f.termsHash, f.paidAt]);
  return createHash("sha256").update(body).digest("hex");
}

/** The record of a paid order, or null when the order is not whole
 * (no estimate or no terms: it cannot have been paid). */
export function marketingPaidRequestOf(o: Order, charge: string,
  paidAt: string): MarketingPaidRequest | null {
  if (!o.estimate || !o.terms) return null;
  const f: Fields = { order: o.id, client: o.client, route: o.route,
    inquiry: o.inquiry, lines: o.estimate.lines, price: o.estimate.price,
    charge, termsHash: o.terms.wordingHash, paidAt };
  const r = MarketingPaidRequest.safeParse({ ...f,
    sha256: marketingPaidRequestHash(f) });
  return r.success ? r.data : null;
}

/** Seals the order's request inside the payment's own transaction. An
 * order already sealed keeps its first record (create-only). */
export async function marketingSealPaid(tx: MarketingStoreOps, o: Order,
  charge: string, paidAt: string): Promise<A> {
  const had = await tx.get(o.client, "paid-request", o.id);
  if (had.ok) return marketingOk({});
  const rec = marketingPaidRequestOf(o, charge, paidAt);
  if (!rec) {
    return marketingBillingRefuse("no-paid-record",
      "the order has no estimate or terms to seal");
  }
  const made = await tx.create(o.client, "paid-request", rec);
  return made.ok ? marketingOk({}) : made;
}

/** What differs between the sealed record and the order now, in words;
 * empty when the order still matches what was paid for. */
export function marketingPaidRequestProblems(rec: MarketingPaidRequest,
  o: Order): string[] {
  const out: string[] = [];
  const { sha256, ...f } = rec;
  if (marketingPaidRequestHash(f) !== sha256) {
    out.push("the sealed record does not match its hash");
  }
  if (rec.route !== o.route) out.push("the route changed");
  if (rec.inquiry !== o.inquiry) out.push("the inquiry changed");
  if (o.estimate?.price !== rec.price) out.push("the price changed");
  const now = JSON.stringify((o.estimate?.lines ?? [])
    .map((l) => [l.label, l.count]));
  if (now !== JSON.stringify(rec.lines.map((l) => [l.label, l.count]))) {
    out.push("the selected lines changed");
  }
  return out;
}

/** The delivery check of a paid order: it reads the sealed record. No
 * record, or an order that no longer matches it, holds the delivery. */
export async function marketingDeliveryReadsPaid(s: Reads, o: Order):
  Promise<MarketingBillingAnswer<object>> {
  // a practice order at 0 paid nothing, so nothing was sealed (5ca)
  if (o.practice && Number(o.estimate?.price) === 0) return marketingOk({});
  const got = await s.get(o.client, "paid-request", o.id);
  if (!got.ok) {
    return marketingBillingRefuse("no-paid-record",
      "no sealed record of what the client paid for");
  }
  const why = marketingPaidRequestProblems(got.record, o);
  return why.length === 0 ? marketingOk({})
    : marketingBillingRefuse("paid-record-changed", why.join("; "));
}

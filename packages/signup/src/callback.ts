// The provider's call-back: verified first, acted on once. A paid
// event opens the period and issues its invoice; a failed one holds
// spending work and tells the client. The same event twice does
// nothing the second time; a forged one does nothing at all.
import type { Book } from "./book";
import { issueInvoice, type Supplier } from "./invoice";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";

export type CallbackCode = "bad-signature" | "bad-event" | "not-connected"
  | "timeout" | "declined" | "bad-input" | "provider-refused"
  | "unknown-session" | "amount-mismatch" | "not-for-us";

export type CallbackDeps = {
  book: Book; pay: PayPort; supplier: Supplier; now: () => Date;
};

/** `applied` is false when the event had been handled before. */
export async function handleCallback(d: CallbackDeps, body: string,
  signature: string): Promise<R<{ applied: boolean }, CallbackCode>> {
  const v = await d.pay.verify(body, signature, d.now().getTime());
  if (!v.ok) return v;
  const e = v.event;
  const p = [...d.book.periods.values()]
    .find((x) => x.session === e.session && x.client === e.client);
  if (!p) return refuse("unknown-session", "No period for this event.");
  if (e.amount !== p.order.gross || e.currency !== "AED") {
    return refuse("amount-mismatch", "The sum is not the one asked.");
  }
  if (!d.book.claimEvent(e.id)) return { ok: true, applied: false };
  const at = d.now().toISOString();
  if (e.kind === "paid") {
    if (p.state !== "paid") {
      p.state = "paid"; p.paidAt = at;
      issueInvoice({ book: d.book, supplier: d.supplier, period: p, at });
      d.book.notices.push({ client: p.client, period: p.id, at,
        kind: "paid", text: "Payment received. Your work has opened." });
    }
  } else if (p.state !== "paid") {
    p.state = "payment-failed";
    d.book.notices.push({ client: p.client, period: p.id, at,
      kind: "payment-failed", text: "Your payment did not go through. "
        + "Work that spends is on hold until it does." });
  }
  return { ok: true, applied: true };
}

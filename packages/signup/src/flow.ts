// The flow of a new client: prove an e-mail, give the business name
// and accept the terms, choose a tier, pay on the hosted page.
import type { Book, Client, Period } from "./book";
import type { EmailProof } from "./email-proof";
import { issueInvoice, type Supplier } from "./invoice";
import { buildOrder, type TierLines } from "./order";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";
import type { Text } from "./terms";

export type FlowDeps = {
  book: Book; proof: EmailProof; pay: PayPort; supplier: Supplier;
  texts: Record<Text["id"], Text>; now: () => Date;
  /** The one place that reads a tier by its name. */
  tier: (name: string) => TierLines | null;
  /** VAT as a rate in basis points, with where it was read. */
  vatBp: number;
};

const slug = (s: string) => s.toLowerCase().normalize("NFKD")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export function createFlow(d: FlowDeps) {
  const month = () => d.now().toISOString().slice(0, 7);
  return {
    start: (email: string) => d.proof.start(email),
    async confirm(proof: string, code: string):
    Promise<R<{ email: string }>> {
      const r = await d.proof.check(proof, code);
      if (r.ok) d.book.verified.set(r.email, r.email);
      return r;
    },
    /** Makes the client once the e-mail is proved, the name given
     * and both texts accepted at their current versions. */
    complete(i: { email: string; business: string; terms: string;
      privacy: string }): R<{ client: Client }> {
      if (!d.book.verified.has(i.email)) {
        return refuse("email-not-proved", "Prove the e-mail first.");
      }
      const business = i.business.trim();
      if (business.length < 2 || business.length > 120) {
        return refuse("bad-business", "Give the business's name.");
      }
      if (i.terms !== d.texts.terms.version
        || i.privacy !== d.texts.privacy.version) {
        return refuse("terms-not-accepted",
          "Accept the current terms and privacy notice.");
      }
      const at = d.now().toISOString();
      const id = `${slug(business) || "client"}-${d.book.clients.size + 1}`;
      const client: Client = { id, business, email: i.email,
        acceptance: { terms: i.terms, privacy: i.privacy, at },
        createdAt: at };
      d.book.clients.set(id, client);
      d.book.verified.delete(i.email);
      return { ok: true, client };
    },
    /** The order of a chosen tier for this month; once per month. */
    choose(client: string, tier: string): R<{ period: Period }> {
      if (!d.book.clients.has(client)) {
        return refuse("no-client", "No such client.");
      }
      const t = d.tier(tier);
      const order = t && buildOrder(t, d.vatBp);
      if (!order) return refuse("bad-tier", "That tier cannot be ordered.");
      const id = `${client}-${month()}`;
      const had = d.book.periods.get(id);
      if (had && had.state === "paid") {
        return refuse("already-paid", "This month is paid.");
      }
      const period: Period = { id, client, month: month(), order,
        state: "awaiting-payment", ...(had?.session
          ? { session: had.session } : {}) };
      d.book.periods.set(id, period);
      return { ok: true, period };
    },
    async pay(period: string, urls: { success: string; cancel: string }):
    Promise<R<{ url: string }>> {
      const p = d.book.periods.get(period);
      const c = p && d.book.clients.get(p.client);
      if (!p || !c) return refuse("no-period", "No such order.");
      const r = await d.pay.create({ client: c.id, period: p.id,
        email: c.email, idempotencyKey: `${p.id}:${p.order.gross}`,
        amount: p.order.gross, successUrl: urls.success,
        cancelUrl: urls.cancel, lines: [
          ...p.order.lines.map((l) => ({ description: l.description,
            quantity: l.quantity, unit: l.unit })),
          { description: `VAT ${p.order.vat.rateBp / 100}%`, quantity: 1,
            unit: p.order.vat.amount }] });
      if (!r.ok) return r;
      p.session = r.session; p.state = "awaiting-payment";
      return { ok: true, url: r.url };
    },
    /** The operator says a period is paid by other means. */
    markPaid(period: string, operator: string): R<{ invoice: string }> {
      const p = d.book.periods.get(period);
      if (!p) return refuse("no-period", "No such order.");
      const at = d.now().toISOString();
      p.state = "paid"; p.markedBy = operator; p.paidAt = at;
      const v = issueInvoice({ book: d.book, supplier: d.supplier,
        period: p, at });
      return { ok: true, invoice: v.number };
    },
  };
}

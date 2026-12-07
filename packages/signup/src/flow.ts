// The flow of a new client: prove an e-mail, give the business name
// and accept the terms, choose a tier, pay on the hosted page. The
// client is made in the Store; its owner's session is the host's.
import type { Book, Order } from "./book";
import type { EmailProof } from "./email-proof";
import { ensureInvoice, type Supplier } from "./invoice";
import { buildOrder, type TierLines } from "./order";
import type { PayPort } from "./pay";
import { refuse, type R } from "./result";
import type { Text } from "./terms";

export type FlowDeps = {
  book: Book; proof: EmailProof; pay: PayPort; supplier: Supplier;
  texts: Record<Text["id"], Text>; now: () => Date;
  /** The one place that reads a tier by its name. */
  tier: (name: string) => TierLines | null;
  /** VAT as a rate in basis points (5% = 500). */
  vatBp: number;
};

const slug = (s: string) => s.toLowerCase().normalize("NFKD")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

/** The owner a new client gets; the host opens its session. */
export type Owner = { userId: string; name: string };

export function createFlow(d: FlowDeps) {
  const month = () => d.now().toISOString().slice(0, 7);
  const verified = new Set<string>();
  return {
    start: (email: string) => d.proof.start(email),
    async confirm(proof: string, code: string):
    Promise<R<{ email: string }>> {
      const r = await d.proof.check(proof, code);
      if (r.ok) verified.add(r.email);
      return r;
    },
    /** Makes the client once the e-mail is proved, the name given
     * and both texts accepted at their current versions. */
    async complete(i: { email: string; business: string; terms: string;
      privacy: string }): Promise<R<{ client: string; owner: Owner }>> {
      if (!verified.has(i.email)) {
        return refuse("email-not-proved", "Prove the e-mail first.");
      }
      const business = i.business.trim();
      if (business.length < 2 || business.length > 80) {
        return refuse("bad-business", "Give the business's name.");
      }
      if (i.terms !== d.texts.terms.version
        || i.privacy !== d.texts.privacy.version) {
        return refuse("terms-not-accepted",
          "Accept the current terms and privacy notice.");
      }
      const at = d.now().toISOString();
      const client = await d.book.newClient(slug(business) || "client",
        { business, email: i.email, createdAt: at },
        { version: `${i.terms}+${i.privacy}`, at,
          wording: d.texts.terms.body + "\n" + d.texts.privacy.body,
          by: { userId: `owner-${i.email}`.slice(0, 80),
            name: business } });
      verified.delete(i.email);
      return { ok: true, client,
        owner: { userId: `owner-${i.email}`.slice(0, 80),
          name: business } };
    },
    /** The order of a chosen tier for this month; not once it is
     * paid. */
    async choose(client: string, tier: string):
    Promise<R<{ order: Order }>> {
      if (!(await d.book.account(client))) {
        return refuse("no-client", "No such client.");
      }
      const t = d.tier(tier);
      const draft = t && buildOrder(t, d.vatBp);
      if (!draft) return refuse("bad-tier",
        "That tier cannot be ordered.");
      const id = `${client}-${month()}`;
      const had = await d.book.order(client, id);
      if (had?.state === "paid") {
        return refuse("already-paid", "This month is paid.");
      }
      const order: Order = { ...draft, id, client, month: month(),
        state: "awaiting-payment", notices: [],
        createdAt: d.now().toISOString() };
      await d.book.saveOrder(order);
      return { ok: true, order };
    },
    async pay(client: string, id: string,
      urls: { success: string; cancel: string }):
    Promise<R<{ url: string }>> {
      const o = await d.book.order(client, id);
      const a = o && await d.book.account(client);
      if (!o || !a) return refuse("no-order", "No such order.");
      const r = await d.pay.create({ client, period: o.id,
        email: a.email, idempotencyKey: `${o.id}:${o.grossFils}`,
        amount: o.grossFils, successUrl: urls.success,
        cancelUrl: urls.cancel, lines: [
          ...o.lines.map((l) => ({ description: l.description,
            quantity: l.quantity, unit: l.unitFils })),
          { description: `VAT ${o.vat.rateBp / 100}%`, quantity: 1,
            unit: o.vat.amountFils }] });
      if (!r.ok) return r;
      await d.book.saveOrder({ ...o, session: r.session,
        state: "awaiting-payment" });
      return { ok: true, url: r.url };
    },
    /** The operator says an order is paid by other means. */
    async markPaid(client: string, id: string, operator: string):
    Promise<R<{ invoice: string }>> {
      const o = await d.book.order(client, id);
      if (!o) return refuse("no-order", "No such order.");
      const at = d.now().toISOString();
      const paid: Order = { ...o, state: "paid", markedBy: operator,
        paidAt: at };
      await d.book.saveOrder(paid);
      const inv = await ensureInvoice({ book: d.book,
        supplier: d.supplier, order: paid, at });
      if (!inv) return refuse("no-invoice", "No invoice number yet.");
      await d.book.saveOrder({ ...paid, invoice: inv.number });
      return { ok: true, invoice: inv.number };
    },
  };
}

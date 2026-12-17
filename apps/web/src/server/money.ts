// What a client is shown of money: the priced lines of a tier, and its
// own orders and invoices. Loaded by file address (it reads the
// sign-up package), and given plain data back. The agency charges no
// VAT (one setting, AGENCY_VAT_BP, 0); if it is ever set, VAT is a
// line of its own; a boosting line is passed on at cost and carries
// a note that its tax treatment is for the accountant. Nothing here
// says that anything is compliant with a tax rule.
import { AGENCY_VAT_BP, buildOrder, storeBook, tierLinesFrom }
  from "@payroll/marketing-signup";
import type { MarketingPlanPeriod } from "@payroll/contract";
import type { HostKit } from "./kit";

export const VAT_BP = AGENCY_VAT_BP;

export type PricedLine = { kind: string; description: string;
  quantity: number; unitFils: number; netFils: number;
  taxNote: boolean };
export type PricedTier = { tier: string; lines: PricedLine[];
  netFils: number; vatFils: number; grossFils: number };

/** The days the offered tiers are priced for before the client has
 * chosen a period: one week, the unit a tier row is written in. */
export const QUOTE_DAYS = 7;

/** The rows of an agency recommendation's tiers, each priced as its
 * order would be. A row that cannot be priced is left out. */
export function pricedTiers(rows: unknown, days: number = QUOTE_DAYS):
  PricedTier[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((r) => {
    const t = tierLinesFrom(r);
    const o = t ? buildOrder(t, VAT_BP, days) : null;
    return o ? [{ tier: o.tier, netFils: o.netFils,
      vatFils: o.vat.amountFils, grossFils: o.grossFils,
      lines: o.lines.map((l) => ({ kind: l.kind,
        description: l.description, quantity: l.quantity,
        unitFils: l.unitFils, netFils: l.netFils,
        taxNote: l.taxNote !== undefined })) }] : [];
  });
}

export type OrderView = { id: string; period: MarketingPlanPeriod;
  tier: string;
  state: string; lines: PricedLine[]; netFils: number; vatFils: number;
  grossFils: number; creditFils: number; invoice?: string;
  paidAt?: string; cardInvoiceUrl?: string };
export type InvoiceView = { number: string; issuedOn: string;
  grossFils: number; order: string };

/** One client's orders and invoices, newest first. */
export async function moneyOf(k: HostKit, client: string):
Promise<{ orders: OrderView[]; invoices: InvoiceView[] }> {
  const book = storeBook(k.ports.store, k.capabilities.billing);
  const [orders, invoices] = await Promise.all([book.orders(client),
    book.invoices(client)]);
  return {
    orders: orders.map((o) => ({ id: o.id, period: o.period, tier: o.tier,
      state: o.state, netFils: o.netFils, vatFils: o.vat.amountFils,
      grossFils: o.grossFils, creditFils: o.creditFils,
      ...(o.invoice ? { invoice: o.invoice } : {}),
      ...(o.paidAt ? { paidAt: o.paidAt } : {}),
      ...(o.providerInvoice?.url
        ? { cardInvoiceUrl: o.providerInvoice.url } : {}),
      lines: o.lines.map((l) => ({ kind: l.kind,
        description: l.description, quantity: l.quantity,
        unitFils: l.unitFils, netFils: l.netFils,
        taxNote: l.taxNote !== undefined })) }))
      .sort((a, b) => b.period.start.localeCompare(a.period.start)),
    invoices: invoices.map((i) => ({ number: i.number,
      issuedOn: i.issuedOn, grossFils: i.grossFils, order: i.order }))
      .sort((a, b) => b.issuedOn.localeCompare(a.issuedOn)),
  };
}

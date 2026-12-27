// What a client is shown of money: the priced lines of a tier, and its
// own orders and invoices. Loaded by file address (it reads the
// sign-up package), and given plain data back. The price is plain AED
// with no tax line (LEDGER 4ru); a boosting line is passed on at cost
// and carries a note that its tax treatment is for the accountant.
// Nothing here says that anything is compliant with a tax rule.
import { buildOrder, marketingPriceShown, storeBook, tierLinesFrom, servicesOf }
  from "@payroll/marketing-signup";
import type { MarketingPlanPeriod } from "@payroll/contract";
import type { HostKit } from "./kit";
import { priceTable } from "./price-table";

export type PricedLine = { kind: string; description: string;
  quantity: number; unitFils: number; netFils: number;
  taxNote: boolean };
export type PricedTier = { unpriced?: boolean; tier: string;
  lines: PricedLine[]; netFils: number; grossFils: number };

/** The days the offered tiers are priced for before the client has
 * chosen a period: one week, the unit a tier row is written in. */
export const QUOTE_DAYS = 7;

/** The rows of an agency recommendation's tiers, each priced as its
 * order would be. A row that cannot be priced is left out. */
export function pricedTiers(rows: unknown, days: number = QUOTE_DAYS):
  PricedTier[] {
  if (!Array.isArray(rows)) return [];
  const table = priceTable();
  return rows.flatMap((r) => {
    const t = tierLinesFrom(r);
    const o = t ? buildOrder(t, days) : null;
    return o ? [{ tier: o.tier, netFils: o.netFils,
      grossFils: o.grossFils,
      ...(marketingPriceShown(table, o) ? {} : { unpriced: true }),
      lines: o.lines.map((l) => ({ kind: l.kind,
        description: l.description, quantity: l.quantity,
        unitFils: l.unitFils, netFils: l.netFils,
        taxNote: l.taxNote !== undefined })) }] : [];
  });
}

export type OrderView = { unpriced?: boolean; id: string;
  period: MarketingPlanPeriod;
  /** The service the order is for (sign-up's service id), where it
   * names one: the content order is `organic-social`. */
  service?: string; tier: string;
  /** What it covers: that service, or those of its tier. */
  services: readonly string[];
  state: string; lines: PricedLine[]; netFils: number;
  grossFils: number; creditFils: number; invoice?: string;
  paidAt?: string; cardInvoiceUrl?: string };
export type InvoiceView = { number: string; issuedOn: string;
  grossFils: number; order: string };

/** One client's orders and invoices, newest first. */
export async function moneyOf(k: HostKit, client: string):
Promise<{ orders: OrderView[]; invoices: InvoiceView[] }> {
  const book = storeBook(k.ports.store, k.capabilities.billing);
  const table = priceTable();
  const [orders, invoices] = await Promise.all([book.orders(client),
    book.invoices(client)]);
  return {
    orders: orders.filter((o) => !o.replacedBy).map((o) => ({ id: o.id,
      period: o.period, tier: o.tier,
      ...(o.service ? { service: o.service } : {}), state: o.state,
      services: servicesOf(o),
      netFils: o.netFils,
      grossFils: o.grossFils, creditFils: o.creditFils,
      ...(marketingPriceShown(table, o) ? {} : { unpriced: true }),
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

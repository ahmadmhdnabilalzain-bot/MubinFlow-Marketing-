// The client's own money pages: the plan's priced lines, orders and
// invoices. The seat's own client only; the Identity port decides.
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";
import { tiersShown } from "../../lib/shown";
import type { InvoiceView, OrderView, PricedTier } from "../money";

export type { InvoiceView, OrderView, PricedLine, PricedTier }
  from "../money";

type Money = typeof import("../money");
const money = () => loadServer<Money>("money.ts");

/** The tiers of a recommendation body, priced. */
export async function priced(rows: unknown): Promise<PricedTier[]> {
  return (await money()).pricedTiers(rows);
}

/** The orders and invoices of the seat's own client. */
export async function moneyOf(seat: Seat, client: string):
Promise<Result<{ orders: OrderView[]; invoices: InvoiceView[] }>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  return yes(await (await money()).moneyOf(s.value, client));
}

/** The tiers on offer: those of the newest agency recommendation. */
export async function offeredTiers(seat: Seat, client: string):
Promise<Result<{ version: number; tiers: PricedTier[] } | null>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const l = await s.value.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === "agency-recommendation");
  const top = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0] : undefined;
  if (!top) return yes(null);
  const body = top.body as { tiers?: unknown };
  // a proposal with no total for an option is not shown (`LEDGER.md` 4bo)
  if (!tiersShown(body.tiers as never)) return yes(null);
  return yes({ version: top.envelope.version,
    tiers: await priced(body.tiers) });
}

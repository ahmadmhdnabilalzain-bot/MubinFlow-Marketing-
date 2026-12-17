// The pieces the client's stated budget and days hold, worked out from
// the stored records with the engine's rule. Agents that decide counts
// read it as data (`intake_read`, part "sizing"), and a calendar that
// holds more pieces, or runs for more days, than were asked is refused.
import {
  marketingPeriodOf, type MarketingContentKind, type MarketingRate,
} from "@payroll/contract";
import {
  marketingPlanSizing, MARKETING_NO_PRICE_TEXT,
  type MarketingSizedPeriod,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** What the host knows of prices: today's rate, for costs, and the
 * owner's price of one piece of each kind where the owner has set one
 * (4ml). A price is never worked out from cost. */
export type MarketingPricing = () => Promise<{
  rate: MarketingRate;
  ownerPriceFils?: Partial<Record<MarketingContentKind, number>>;
} | null>;

/** The sizing of one client's period, with the days asked. */
export type MarketingSizing = {
  days: number;
  asked: MarketingSizedPeriod;
  perWeek: MarketingSizedPeriod;
  /** The most pieces the days asked hold. */
  askedPieces: number;
};

const latest = <T extends { version: number }>(rows: T[]): T | undefined =>
  rows.reduce<T | undefined>((a, b) =>
    !a || b.version > a.version ? b : a, undefined);

/** No sizing, because a part of a cost is missing or stale: the
 * reason names the kind and the part. */
export type MarketingSizingUnavailable = { unavailable: string };

/** A sum and days the account manager asks about, in place of the
 * stored ones. */
export type MarketingSizingAsk = { budget?: string; days?: number };

/** The sizing, or null when a record or the pricing is missing: then
 * nothing is enforced, and the agents are told there is none. When a
 * part of a cost is missing or stale the answer says which. With
 * `ask`, the sum or the days given replace the stored ones. */
export async function marketingSizingFor(ops: MarketingStoreOps,
  pricing: MarketingPricing | undefined, client: string, period: string,
  ask: MarketingSizingAsk = {},
): Promise<MarketingSizing | MarketingSizingUnavailable | null> {
  if (!pricing) return null;
  const [b, c, t, m, caps, p, pr] = await Promise.all([
    ops.get(client, "period-budget", period),
    ops.get(client, "content-choice", client),
    ops.list(client, "cost-table"), ops.list(client, "default-mix"),
    ops.list(client, "capability"), pricing(),
    ops.get(client, "profile", client)]);
  const noBudget = !b.ok && ask.budget === undefined;
  if (noBudget || !c.ok || !t.ok || !m.ok || !caps.ok || !p) return null;
  const table = latest(t.records.map((r) => r.record));
  const mix = latest(m.records.map((r) => r.record));
  if (!table || !mix) return null;
  if (!p.ownerPriceFils || Object.keys(p.ownerPriceFils).length === 0) {
    return { unavailable: MARKETING_NO_PRICE_TEXT };
  }
  // the days asked, else the days the budget states, else the days of
  // the period itself: there is no month to size for (LEDGER 4nr)
  const days = ask.days ?? (b.ok ? b.record.days : undefined)
    ?? marketingPeriodOf(period)?.days;
  if (days === undefined) return null;
  const budget = ask.budget
    ?? (b.ok ? b.record.budgets.contentCreating : undefined);
  if (budget === undefined) return null;
  const r = marketingPlanSizing({ budget,
    spanDays: days,
    ...(p.ownerPriceFils ? { ownerPriceFils: p.ownerPriceFils } : {}),
    choice: c.record.mode === "boxes"
      ? { mode: "ticked", kinds: c.record.kinds } : { mode: "experts" },
    mix, costTable: table, today: p.rate.date,
    ...(pr.ok && pr.record.sample ? { sample: true } : {}),
    capabilities: caps.records.map((x) => x.record) });
  if (!r.ok) {
    return r.code === "cost-missing" || r.code === "cost-stale"
      || r.code === "cost-unset" ? { unavailable: r.message } : null;
  }
  return { days, asked: r.asked, perWeek: r.perWeek,
    askedPieces: r.asked.perKind.reduce((n, k) => n + k.count, 0) };
}

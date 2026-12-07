// The pieces the client's stated budget and days hold, worked out from
// the stored records with the engine's rule. Agents that decide counts
// read it as data (`intake_read`, part "sizing"), and a calendar that
// holds more pieces, or runs for more days, than were asked is refused.
import type { MarketingRate } from "@payroll/contract";
import {
  marketingPlanSizing, MARKETING_MONTH_DAYS,
  type MarketingSizedPeriod,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** What the host knows of prices: the multiplier and today's rate. */
export type MarketingPricing = () => Promise<
  { multiplier: number; rate: MarketingRate } | null>;

/** The sizing of one client's period, with the days asked. */
export type MarketingSizing = {
  days: number;
  asked: MarketingSizedPeriod;
  perWeek: MarketingSizedPeriod;
  perMonth: MarketingSizedPeriod;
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
  const days = ask.days ?? (b.ok ? b.record.days : undefined)
    ?? MARKETING_MONTH_DAYS;
  const budget = ask.budget
    ?? (b.ok ? b.record.budgets.contentCreating : undefined);
  if (budget === undefined) return null;
  const r = marketingPlanSizing({ budget,
    spanDays: days, multiplier: p.multiplier, rate: p.rate,
    choice: c.record.mode === "boxes"
      ? { mode: "ticked", kinds: c.record.kinds } : { mode: "experts" },
    mix, costTable: table, today: p.rate.date,
    ...(pr.ok && pr.record.sample ? { sample: true } : {}),
    capabilities: caps.records.map((x) => x.record) });
  if (!r.ok) {
    return r.code === "cost-missing" || r.code === "cost-stale"
      || r.code === "cost-unset" ? { unavailable: r.message } : null;
  }
  return { days, asked: r.asked, perWeek: r.perWeek, perMonth: r.perMonth,
    askedPieces: r.asked.perKind.reduce((n, k) => n + k.count, 0) };
}

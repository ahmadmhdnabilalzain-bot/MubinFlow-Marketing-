// LEDGER 5dp: the one rule both roads ask: the paid orders of a service
// running on the date. One is the matter's; none or several are held.
// Eight cases, the same table wherever orders are told.
import { describe, expect, it } from "vitest";
import { marketingClientOrders }
  from "../../../src/marketing/services/client-orders";
import { marketingOrdersFor }
  from "../../../src/marketing/services/matter-order";

type Row = { service?: string; paid?: string; start?: string;
  state?: string; closed?: string };
const store = (rows: Row[]) => {
  const job = (n: number) => `C-0001-J00${n + 1}`;
  const kinds: Record<string, object[]> = {
    job: rows.map((_, n) => ({ number: job(n), order: `o${n + 1}` })),
    "signup-order": rows.map((r, n) => ({ id: `o${n + 1}`,
      state: r.state ?? "paid", service: r.service ?? "website",
      paidAt: `${r.paid ?? "2026-11-01"}T09:00:00.000Z`,
      period: { start: r.start ?? "2026-11-01", days: 30 } })),
    "job-history": rows.flatMap((r, n) => r.closed ? [{ seq: 1,
      jobNumber: job(n), kind: "closed",
      at: `${r.closed}T09:00:00.000Z` }] : []) };
  return { list: async (_c: string, kind: string) => ({ ok: true,
    records: (kinds[kind] ?? []).map((record) => ({ record })) }) };
};
const live = { paid: "2026-11-01" };
const closed = { paid: "2026-09-01", closed: "2026-10-01" };
const social = (start: string, paid: string) =>
  ({ service: "organic-social", start, paid });
const renewed = [social("2026-11-01", "2026-10-25"),
  social("2026-12-01", "2026-11-25")];
const J1 = "C-0001-J001", J2 = "C-0001-J002";

type Case = [string, Row[], string | undefined, string | undefined,
  string[]];
const CASES: Case[] = [
  ["live and closed, today", [closed, live], "website", "2026-11-10",
    [J2]],
  ["live and closed, in the closed one's time", [closed, live], "website",
    "2026-09-15", [J1]],
  ["paid and unpaid", [live, { state: "awaiting-payment" }], "website",
    "2026-11-10", [J1]],
  ["renewal, before the change", renewed, "organic-social", "2026-11-28",
    [J1]],
  ["renewal, after the change", renewed, "organic-social", "2026-12-02",
    [J2]],
  ["two services", [live, social("2026-11-01", "2026-11-01")],
    "organic-social", "2026-11-10", [J2]],
  ["two of one service overlapping", [live, live], "website",
    "2026-11-10", [J1, J2]],
  ["no order at that date", [live, live], "website", "2026-08-01", []],
  ["date unknown, one order", [live], "website", undefined, [J1]],
  ["date unknown, live and closed", [closed, live], "website", undefined,
    [J1, J2]],
];

describe("the orders of a service on a date", () => {
  it.each(CASES)("%s", async (_name, rows, service, date, jobs) => {
    const orders = await marketingClientOrders(store(rows) as never, "c1");
    expect(marketingOrdersFor(orders, service, date)
      .map((o) => o.jobNumber)).toEqual(jobs);
  });
});

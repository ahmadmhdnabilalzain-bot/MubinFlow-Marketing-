import { describe, expect, it } from "vitest";
import { marketingRateTable } from "../../src/marketing/rates-table";
import { marketingRateReach } from "../../src/marketing/rates-reach";

// Stand-in rows (a made-up quote), not real UAE figures.
const row = { id: "q1", platform: "meta", metric: "cpm", low: 20,
  planning: 25, high: 40, basis: "rep-quote", source: "stand-in quote Q1",
  dateRead: "2026-11-01", validUntil: "2026-12-31" } as const;

function table(rows: unknown) {
  const t = marketingRateTable(rows);
  if (!t.ok) throw new Error(t.message);
  return t.table;
}

describe("rate table", () => {
  it("finds a row and marks an assumption", () => {
    const t = table([row, { ...row, id: "a1", platform: "tiktok",
      basis: "assumption" }]);
    const a = t.lookup({ platform: "meta", metric: "cpm",
      asOf: "2026-12-10" });
    expect(a).toMatchObject({ ok: true });
    const b = t.lookup({ platform: "tiktok", metric: "cpm",
      asOf: "2026-12-10" });
    expect(b.ok).toBe(true);
    if (b.ok) expect(b.marked.startsWith("[assumption]")).toBe(true);
  });
  it("says not known and names no figure", () => {
    const x = table([row]).lookup({ platform: "snapchat", metric: "cpm",
      asOf: "2026-12-10" });
    expect(x).toMatchObject({ ok: false, code: "not-known" });
  });
  it("refuses a lapsed quote and an old read", () => {
    const t = table([row]);
    expect(t.lookup({ platform: "meta", metric: "cpm",
      asOf: "2027-01-05" })).toMatchObject({ code: "stale" });
    expect(t.lookup({ platform: "meta", metric: "cpm", asOf: "2026-12-10",
      maxAgeDays: 10 })).toMatchObject({ code: "stale" });
  });
  it("refuses a row out of order, a bad date and a repeated id", () => {
    expect(marketingRateTable([{ ...row, low: 50 }]).ok).toBe(false);
    expect(marketingRateTable([{ ...row, dateRead: "2026-13-40" }]).ok)
      .toBe(false);
    expect(marketingRateTable([row, row])).toMatchObject({
      code: "duplicate" });
    expect(marketingRateTable([{ ...row, extra: 1 }]).ok).toBe(false);
  });
  it("keeps segments apart", () => {
    const t = table([{ ...row, segment: "leads" }]);
    expect(t.lookup({ platform: "meta", metric: "cpm", asOf: "2026-12-10" }))
      .toMatchObject({ code: "not-known" });
  });
});

// AED 1,000 at CPM 25 = 1,000 / 25 x 1,000 = 40,000 impressions;
// at the high rate 40 it is 25,000; at the low rate 20 it is 50,000.
describe("reach from a rate", () => {
  const t = table([row, { ...row, id: "c", metric: "cpc", low: 1,
    planning: 2, high: 4 }]);
  it("works impressions at the three rates", () => {
    const f = t.lookup({ platform: "meta", metric: "cpm",
      asOf: "2026-12-10" });
    if (!f.ok) throw new Error("none");
    expect(marketingRateReach(f.rate, 1000)).toMatchObject({
      fewest: 25000, planning: 40000, most: 50000 });
  });
  it("works clicks, and refuses a rate that gives neither", () => {
    const f = t.lookup({ platform: "meta", metric: "cpc",
      asOf: "2026-12-10" });
    if (!f.ok) throw new Error("none");
    expect(marketingRateReach(f.rate, 1000)).toMatchObject({
      fewest: 250, planning: 500, most: 1000 });
    expect(marketingRateReach({ ...f.rate, metric: "cpl" }, 1000).ok)
      .toBe(false);
    expect(marketingRateReach(f.rate, -1).ok).toBe(false);
  });
});

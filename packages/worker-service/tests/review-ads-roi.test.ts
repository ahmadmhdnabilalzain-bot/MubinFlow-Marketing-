// Review of the sales and enquiries block (LEDGER 4vd): the range shown
// for a place must cover every method, including the ones that give it
// nothing; wording must be right for one record as for many.
import { marketingClientArabicShown } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { ROI_RECORDS, roiBlock, roiWords } from "../src/ads-roi";
import { C, ORDER, rig } from "./ads-kit";

const rows = (...p: string[]) => p.map((platform) => ({
  platform: platform as never, now: { spendAed: 0, results: 1 } }));
const base = (...p: string[]) => ({ client: C, order: ORDER,
  from: "2026-12-02", to: "2027-01-01", rows: rows(...p) });
const path = (...p: string[]) => ({ path: p, converted: true });

describe("review: the share range of a place", () => {
  it("starts at nothing for a place only some methods credit", async () => {
    const r = rig();
    // google is only ever in the middle: first and last touch give it
    // nothing, so the low end of its range is 0, not its linear share.
    const journeys = Array.from({ length: 12 }, () =>
      path("meta", "google", "tiktok"));
    await r.records.put(ROI_RECORDS, `${C}/${ORDER}`, { events: [],
      journeys });
    const b = await roiBlock(r.e, base("meta", "tiktok", "google"),
      "2027-01-02T05:00:00.000Z");
    const g = b.share.find((s) => s.place === "google")!;
    expect(g.low).toBe(0);
    expect(g.high).toBeGreaterThan(0);
  });
});

describe("review: one record reads as one", () => {
  const b = (o: object) => ({ state: "few" as const, from: "a", to: "b",
    purchases: 1, enquiries: 0, valueAed: 10, enquiryValueAed: null,
    platforms: [], otherCurrency: 0, left: 1,
    platformResults: 1, paths: 0, share: [], recordFrom: "c", ...o });
  it("says '1 record was', not '1 records were'", () => {
    const w = roiWords(b({}));
    expect(w.en).not.toMatch(/\b1 records\b/);
    expect(w.en).toMatch(/1 record was left out/);
    expect(w.ar).not.toMatch(/1 سجلات/);
  });
});

describe("4me: the Arabic of the sales block waits for its gate", () => {
  const b = (o: object) => ({ state: "enough" as const, from: "a", to: "b",
    purchases: 2, enquiries: 1, valueAed: 10, enquiryValueAed: null,
    platforms: [], otherCurrency: 0, left: 0,
    platformResults: 3, paths: 12, share: [{ place: "meta", low: 20,
      high: 60 }], recordFrom: "c", ...o });
  it("the client reads the English until the group has a record", () => {
    const w = roiWords(b({}));
    if (marketingClientArabicShown("ads-roi")) {
      expect(w.ar).toMatch(/[\u0600-\u06FF]/);
      expect(w.ar).not.toBe(w.en);
    } else expect(w.ar).toBe(w.en);
    expect(w.en).not.toMatch(/[\u0600-\u06FF]/);
  });
});

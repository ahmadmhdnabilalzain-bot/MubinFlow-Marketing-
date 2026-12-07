// The quota table is data with its page and day; an old one refuses.
import { describe, expect, it } from "vitest";
import { ALLOWANCE, COST, estimatePublish, PAGE, READ_ON } from "../src";

describe("the quota estimate", () => {
  it("an upload uses its own bucket; a cover costs 50 units", () => {
    expect(estimatePublish({ cover: false, today: "2026-12-07" }))
      .toMatchObject({ ok: true, uploads: 1, units: 0, readOn: READ_ON });
    expect(estimatePublish({ cover: true, today: "2026-12-07" }))
      .toMatchObject({ ok: true, uploads: 1, units: 50,
        source: PAGE.quota });
  });
  it("a table older than the limit refuses", () => {
    const a = estimatePublish({ cover: true, today: "2027-04-01" });
    expect(a).toMatchObject({ ok: false });
    expect(estimatePublish({ cover: true, today: "2027-04-01",
      maxAgeDays: 365 }).ok).toBe(true);
  });
  it("holds the figures the quota page states", () => {
    expect(COST["thumbnails.set"]).toBe(50);
    expect(COST["comments.insert"]).toBe(50);
    expect(COST["videos.list"]).toBe(1);
    expect(ALLOWANCE).toEqual({ uploads: 100, otherUnits: 10_000 });
  });
});

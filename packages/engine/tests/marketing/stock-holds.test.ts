// A promoted product that is out of stock, or that the stock record does
// not name, holds the plan and the build.
import { describe, expect, it } from "vitest";
import { marketingNextSteps, marketingStockHolds } from
  "../../src/marketing";
import { docOf, facts } from "./e4-kit";

const body = (over: Record<string, unknown> = {}) => ({
  offerAndSalesProcess: { heroStock: [{ product: "Infant sleep basket",
    inStock: false, source: "stock sheet", date: "2026-12-10" }] },
  ...over,
});

describe("stock holds the plan and the build", () => {
  it("holds a promoted product that is out of stock", () => {
    expect(marketingStockHolds(body(), ["Infant sleep basket"]))
      .toEqual([{ product: "Infant sleep basket", why: "out-of-stock" }]);
  });
  it("holds a product the stock record does not name", () => {
    expect(marketingStockHolds(body(), ["Muslin set"]))
      .toEqual([{ product: "Muslin set", why: "not-on-record" }]);
  });
  it("holds nothing for a product in stock or a service business", () => {
    const inStock = body({ offerAndSalesProcess: { heroStock: [{
      product: "infant sleep basket ", inStock: true, source: "s",
      date: "2026-12-10" }] } });
    expect(marketingStockHolds(inStock, ["Infant sleep basket"])).toEqual([]);
    const none = body({ offerAndSalesProcess: {
      heroStock: { notApplicable: "Services only" } } });
    expect(marketingStockHolds(none, ["A visit"])).toEqual([]);
    expect(marketingStockHolds(body(), [])).toEqual([]);
  });
  it("holds paid-media-plan and campaign-build, with the reason", () => {
    const have = [docOf("client-brief", { status: "signed-off",
      clientApproved: true }),
    docOf("paid-media-plan", { status: "signed-off", clientApproved: true }),
    docOf("campaign-build", { status: "draft" })];
    const r = marketingNextSteps(have, facts({ stockHolds: [
      { product: "Infant sleep basket", why: "out-of-stock" }] }));
    if (!r.ok) throw new Error(r.message);
    for (const id of ["paid-media-plan", "campaign-build"]) {
      expect(r.steps.some((x) => x.artifact === id), id).toBe(false);
      expect(r.blocked.find((x) => x.artifact === id)?.why)
        .toContain("out of stock");
    }
  });
});

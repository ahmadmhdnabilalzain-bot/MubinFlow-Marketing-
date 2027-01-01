import { describe, expect, it } from "vitest";
import { marketingStoredFactsOf }
  from "../../../src/marketing/services/stored-facts";

const doc = (artifact: string, version: number, body: unknown,
  status = "signed-off", extra: object = {}) => ({
  envelope: { artifact, version, status, ...extra }, body }) as never;

const brief = doc("client-brief", 1, {
  offerAndSalesProcess: { heroStock: [{ product: "Infant sleep basket",
    inStock: false, source: "sheet", date: "2026-12-10" }] },
});

describe("what stock holds read from the stored documents", () => {
  it("holds a promoted product that is out of stock", () => {
    const plan = doc("paid-media-plan", 1, { creativeAndOffer: {
      promotedProducts: ["Infant sleep basket"] } }, "draft");
    expect(marketingStoredFactsOf([brief, plan]).stockHolds).toEqual([
      { product: "Infant sleep basket", why: "out-of-stock" }]);
  });
  it("reads the promotion of the build too, and of the latest version", () => {
    const old = doc("campaign-build", 1, { campaignTable: {
      promotedProducts: ["Infant sleep basket"] } }, "superseded");
    const now = doc("campaign-build", 2, { campaignTable: {} }, "draft");
    expect(marketingStoredFactsOf([brief, old, now]).stockHolds)
      .toEqual([]);
    expect(marketingStoredFactsOf([brief, old]).stockHolds).toHaveLength(1);
  });
  it("reads nothing before a brief is signed", () => {
    const draft = doc("client-brief", 1, {}, "draft");
    expect(marketingStoredFactsOf([draft]))
      .toEqual({ stockHolds: [] });
  });
  it("keeps one order's hold when another's brief is newer", () => {
    const of = (jobNumber: string, d: any) => ({ ...d, jobNumber });
    const plan = doc("paid-media-plan", 1, { creativeAndOffer: {
      promotedProducts: ["Infant sleep basket"] } }, "draft");
    const later = doc("client-brief", 101, { offerAndSalesProcess: {} });
    expect(marketingStoredFactsOf([of("C-0001-J001", brief),
      of("C-0001-J001", plan), of("C-0001-J002", later)]).stockHolds)
      .toEqual([{ product: "Infant sleep basket", why: "out-of-stock" }]);
  });
});

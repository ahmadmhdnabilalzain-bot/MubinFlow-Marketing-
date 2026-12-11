import { describe, expect, it } from "vitest";
import {
  marketingAssumedFactsOf, marketingProvisionalOf,
} from "../../../src/marketing/services/assumed-facts";

const MARK = { basis: "Benchmark", source: "pack", date: "2026-12-01" };
const doc = (artifact: string, version: number, body: unknown,
  status = "signed-off", extra: object = {}) => ({
  envelope: { artifact, version, status, ...extra }, body }) as never;

const brief = doc("client-brief", 1, {
  budget: { mediaMonthly: { assumed: "9000.00", ...MARK } },
  offerAndSalesProcess: { heroStock: [{ product: "Infant sleep basket",
    inStock: false, source: "sheet", date: "2026-12-10" }] },
});

describe("what the assumed path reads from the stored documents", () => {
  it("lists the brief's assumed fields", () => {
    expect(marketingAssumedFactsOf([brief]).briefAssumed)
      .toEqual(["budget.mediaMonthly"]);
  });
  it("holds a promoted product that is out of stock", () => {
    const plan = doc("paid-media-plan", 1, { creativeAndOffer: {
      promotedProducts: ["Infant sleep basket"] } }, "draft");
    expect(marketingAssumedFactsOf([brief, plan]).stockHolds).toEqual([
      { product: "Infant sleep basket", why: "out-of-stock" }]);
  });
  it("reads the promotion of the build too, and of the latest version", () => {
    const old = doc("campaign-build", 1, { campaignTable: {
      promotedProducts: ["Infant sleep basket"] } }, "superseded");
    const now = doc("campaign-build", 2, { campaignTable: {} }, "draft");
    expect(marketingAssumedFactsOf([brief, old, now]).stockHolds)
      .toEqual([]);
    expect(marketingAssumedFactsOf([brief, old]).stockHolds).toHaveLength(1);
  });
  it("reads nothing before a brief is signed", () => {
    const draft = doc("client-brief", 1, {}, "draft");
    expect(marketingAssumedFactsOf([draft]))
      .toEqual({ briefAssumed: [], stockHolds: [] });
  });
  it("lists the assumed fields a document was written on", () => {
    const d = doc("marketing-strategy", 1, {}, "draft", { provisional: [
      { field: "budget.mediaMonthly", basis: "x" }] });
    expect(marketingProvisionalOf(d)).toEqual(["budget.mediaMonthly"]);
    expect(marketingProvisionalOf(brief)).toEqual([]);
  });
});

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
    expect(marketingStoredFactsOf([brief, plan], [], "").stockHolds).toEqual([
      { product: "Infant sleep basket", why: "out-of-stock" }]);
  });
  it("reads the promotion of the build too, and of the latest version", () => {
    const old = doc("campaign-build", 1, { campaignTable: {
      promotedProducts: ["Infant sleep basket"] } }, "superseded");
    const now = doc("campaign-build", 2, { campaignTable: {} }, "draft");
    expect(marketingStoredFactsOf([brief, old, now], [], "").stockHolds)
      .toEqual([]);
    expect(marketingStoredFactsOf([brief, old], [], "").stockHolds)
      .toHaveLength(1);
  });
  it("reads nothing before a brief is signed", () => {
    const draft = doc("client-brief", 1, {}, "draft");
    expect(marketingStoredFactsOf([draft], [], ""))
      .toEqual({ stockHolds: [] });
  });
});

describe("stock holds and the orders that run on the day", () => {
  const ONE = "C-0001-J001", TWO = "C-0001-J002", DAY = "2027-03-10";
  const of = (jobNumber: string, d: any) => ({ ...d, jobNumber });
  const plan = (job: string, status = "draft") => of(job,
    doc("paid-media-plan", 1, { creativeAndOffer: { promotedProducts:
      ["Infant sleep basket"] } }, status));
  const stocked = (job: string, version: number) => of(job,
    doc("client-brief", version, { offerAndSalesProcess: { heroStock: [{
      product: "Infant sleep basket", inStock: true, source: "sheet",
      date: "2027-03-01" }] } }));
  const docs = [of(ONE, brief), plan(ONE), stocked(TWO, 101), plan(TWO)];
  const ran = { jobNumber: ONE, from: "2027-01-01", to: "2027-01-31" };
  const runs = (jobNumber: string) => ({ jobNumber, from: "2027-03-01" });
  const OUT = [{ product: "Infant sleep basket", why: "out-of-stock" }];

  it("holds nothing for an order that has ended", () => {
    expect(marketingStoredFactsOf(docs, [ran, runs(TWO)], DAY).stockHolds)
      .toEqual([]);
  });
  it("keeps a running order's hold beside a newer brief", () => {
    expect(marketingStoredFactsOf(docs, [runs(ONE), runs(TWO)], DAY)
      .stockHolds).toEqual(OUT);
  });
  it("takes papers of no order whatever runs", () => {
    const bare = [brief, doc("paid-media-plan", 1, { creativeAndOffer: {
      promotedProducts: ["Infant sleep basket"] } }, "draft")];
    expect(marketingStoredFactsOf(bare, [ran], DAY).stockHolds)
      .toEqual(OUT);
  });
});

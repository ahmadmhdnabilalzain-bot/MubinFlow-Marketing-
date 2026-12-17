// LEDGER 4hn: an ad-spend line on a plan carries the client's monthly
// figure, taken at intake.
import { describe, expect, it } from "vitest";
import { MarketingServicePlan } from "../src/marketing-art-service-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("service-plan");
const line = { item: "Ad spend on the client's own card",
  paidBy: "client", note: "paid to the platform by the client" };
const path = (v: unknown) => firstIssuePath(MarketingServicePlan,
  withPath(good, "body.apartLines.0", v));

describe("the monthly ad-spend figure", () => {
  it("is refused when an ad-spend line has no monthly figure", () => {
    expect(path(line)).toBe("body.apartLines.0.monthly");
  });
  it("is accepted with a monthly figure", () => {
    expect(path({ ...line, monthly: "3000.00" })).toBe("");
  });
  it("is not asked of a line that is not ad spend", () => {
    expect(path({ ...line, item: "Printing of proofs" })).toBe("");
  });
});

import { describe, expect, it } from "vitest";
import { MarketingWebsiteBrief } from "../src/marketing-art-website-brief";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-brief");
const FIELDS = ["body.goals.0.target", "body.limits.budget",
  "body.limits.deliveryWeeks", "body.launchAndApproval.launchDate"];
const accepts = (p: string, v: unknown) =>
  MarketingWebsiteBrief.safeParse(withPath(good, p, v)).success;

describe("a figure nobody gave (W-SITE-DOCS)", () => {
  it.each(FIELDS)("%s may say not given, with its reason", (p) => {
    expect(accepts(p, { notGiven: "No signed document states it." }))
      .toBe(true);
  });
  it.each(FIELDS)("%s needs the reason, and nothing else", (p) => {
    expect(accepts(p, { notGiven: "" })).toBe(false);
    expect(accepts(p, { notGiven: "why", value: 1 })).toBe(false);
    expect(accepts(p, undefined)).toBe(false);
  });
  it("still reads a brief with real figures", () => {
    expect(MarketingWebsiteBrief.safeParse(good).success).toBe(true);
  });
});

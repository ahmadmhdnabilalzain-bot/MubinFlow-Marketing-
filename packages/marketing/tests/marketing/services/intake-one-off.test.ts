// One-off work has no term and no monthly calendar; the website asks
// what will change after launch instead. Monthly work keeps both.
import { describe, expect, it } from "vitest";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

describe("one-off work", () => {
  it.each(["website", "logo-identity"] as const)("%s asks no term", (s) => {
    expect(marketingIntakeLine(s, "term")).toBeUndefined();
    expect(marketingIntakeLine(s, "calendar")).toBeUndefined();
  });
  it("monthly work keeps them", () => {
    expect(marketingIntakeLine("organic-social", "term")).toBeDefined();
    expect(marketingIntakeLine("organic-social", "calendar")).toBeDefined();
  });
  it("a website asks what changes after launch, how often, who", () => {
    const q = marketingIntakeLine("website", "maintainer")!;
    expect([q.en].flat().join(" ")).toMatch(/change.*how often.*who/);
    expect(q.usedBy).toContain("website/website-build");
  });
});

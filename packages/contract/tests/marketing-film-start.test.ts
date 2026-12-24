// A film is never made from words alone: a generation plan that asks
// for one is refused.
import { describe, expect, it } from "vitest";
import { MarketingGenerationPlan } from "../src/marketing-art-generation-plan";
import { loadFixture, withPath } from "./marketing-fixture";

describe("no film from words alone", () => {
  it("refuses a film-from-words asset of a plan", () => {
    const good = loadFixture("generation-plan");
    expect(MarketingGenerationPlan.safeParse(good).success).toBe(true);
    const bad = withPath(good, "body.assets.3.kind", "film-from-words");
    const got = MarketingGenerationPlan.safeParse(bad);
    expect(got.success).toBe(false);
    expect(JSON.stringify(got.error?.issues))
      .toContain("never made from words alone");
  });
});

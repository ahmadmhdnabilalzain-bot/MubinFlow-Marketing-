import { describe, expect, it } from "vitest";
import { MarketingClientBrief } from "../src/marketing-art-client-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingClientBrief, withPath(good, p, v));

describe("client-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingClientBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing cost ceiling", "body.goalAndCeiling.costCeiling",
      undefined],
    ["a media budget that is not Money", "body.budget.mediaMonthly",
      "25000"],
    ["an author who is not the producer", "envelope.author",
      "copywriter"],
    ["an unknown baseline", "body.baseline.measures.0.value", "n/a"],
    ["an owner who is a bare name", "envelope.openItems.0.owner", "Faisal"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  describe("the goal needs a date or a horizon", () => {
    const base = withPath(good, "body.goalAndCeiling.horizonMonths",
      undefined);
    it("rejects neither, at the section", () => {
      expect(firstIssuePath(MarketingClientBrief, base))
        .toBe("body.goalAndCeiling");
    });
    it("accepts a target date alone", () => {
      const d = withPath(base, "body.goalAndCeiling.targetDate",
        "2027-06-30");
      expect(MarketingClientBrief.safeParse(d).success).toBe(true);
    });
    it("accepts a horizon alone", () => {
      const h = withPath(good, "body.goalAndCeiling.targetDate",
        undefined);
      expect(MarketingClientBrief.safeParse(h).success).toBe(true);
    });
  });
});

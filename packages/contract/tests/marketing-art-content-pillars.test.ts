import { describe, expect, it } from "vitest";
import { MarketingContentPillars } from
  "../src/marketing-art-content-pillars";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("content-pillars");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingContentPillars, withPath(good, p, v));

describe("content-pillars", () => {
  it("accepts the pack's example", () => {
    const r = MarketingContentPillars.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing test slate", "body.testSlate", undefined],
    ["a stage outside the four", "body.pillars.list.0.stage", "capture"],
    ["a score of six", "body.campaignIdeas.scores.0.reach", 6],
    ["a platform language outside en and ar",
      "body.purposeMix.platforms.0.languages", ["ur"]],
    ["a start date that is words",
      "body.campaignIdeas.ideas.0.start", "01-11"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p.endsWith("languages") ? `${p}.0` : p;
    expect(path(p, value)).toBe(want);
  });

  it("rejects stage shares that do not sum to 100", () => {
    expect(path("body.purposeMix.stages.0.share", 40))
      .toBe("body.purposeMix.stages");
  });
  it("rejects an idea that ends before it starts", () => {
    expect(path("body.campaignIdeas.ideas.0.end", "2027-01-01"))
      .toBe("body.campaignIdeas.ideas.0.end");
  });
  it("rejects a pillar without its details", () => {
    const three = good.body.pillars.details.slice(0, 3);
    expect(path("body.pillars.details", three))
      .toBe("body.pillars.details");
  });
  it("takes two pillars with their details (rule 4za)", () => {
    const two = withPath(good, "body.pillars.list",
      good.body.pillars.list.slice(0, 2));
    const doc = withPath(two, "body.pillars.details",
      good.body.pillars.details.slice(0, 2));
    expect(firstIssuePath(MarketingContentPillars, doc))
      .not.toBe("body.pillars.list");
  });
  it("takes nine topics for a pillar (rule 4za)", () => {
    const nine = Array.from({ length: 9 }, (_x, i) => `topic ${i}`);
    expect(path("body.pillars.details.0.topics", nine))
      .toBe("");
  });
});

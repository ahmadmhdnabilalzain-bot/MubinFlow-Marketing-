import { describe, expect, it } from "vitest";
import { MarketingKeywordMap } from "../src/marketing-art-keyword-map";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("keyword-map");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingKeywordMap, withPath(good, p, v));

describe("keyword-map", () => {
  it("accepts the pack's example", () => {
    const r = MarketingKeywordMap.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing market", "body.scopeAndMethod.market", undefined,
      "body.scopeAndMethod.market"],
    ["an intent not listed", "body.clusters.clusters.0.intent", "buying",
      "body.clusters.clusters.0.intent"],
    ["a volume that is text", "body.clusters.clusters.0.volume", "2,400",
      "body.clusters.clusters.0.volume"],
    ["a value above five", "body.clusters.difficulty.0.value", 6,
      "body.clusters.difficulty.0.value"],
    ["a target that is a count", "body.clusters.targets.4.targetUrl",
      "three guides", "body.clusters.targets.4.targetUrl"],
    ["a missing shared top-10 number",
      "body.scopeAndMethod.sharedTopTenUrls", undefined,
      "body.scopeAndMethod.sharedTopTenUrls"],
    ["a difficulty score that is text", "body.clusters.difficulty.0.score",
      "38", "body.clusters.difficulty.0.score"],
    ["an action not listed", "body.clusters.targets.0.action", "delete",
      "body.clusters.targets.0.action"],
    ["a position that is zero", "body.clusters.results.0.positionNow", 0,
      "body.clusters.results.0.positionNow"],
    ["an Arabic variant with no gloss",
      "body.clusters.variants.1.variants.0", { term: "ليزر" },
      "body.clusters.variants.1.variants.0.gloss"],
    ["a mapping row for a missing cluster", "body.clusters.targets.5.id",
      "C9", "body.clusters.targets"],
    ["a cluster id used twice", "body.clusters.clusters.5.id", "C1",
      "body.clusters.clusters"],
  ])("rejects %s, at its path", (_n, p, value, want) => {
    expect(path(p, value)).toBe(want);
  });
  it("accepts no cannibalisation when it says why", () => {
    const v = withPath(good, "body.cannibalisation",
      { notApplicable: "no two pages share an intent" });
    expect(MarketingKeywordMap.safeParse(v).success).toBe(true);
  });
});

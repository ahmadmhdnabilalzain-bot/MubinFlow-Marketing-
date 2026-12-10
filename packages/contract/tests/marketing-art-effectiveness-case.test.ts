import { describe, expect, it } from "vitest";
import {
  MarketingEffectivenessCase,
} from "../src/marketing-art-effectiveness-case";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("effectiveness-case");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingEffectivenessCase, withPath(good, p, v));

describe("effectiveness-case", () => {
  it("accepts the fixture", () => {
    const r = MarketingEffectivenessCase.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  it.each([
    ["a missing objective date",
      "body.challengeAndObjectives.objectives.0.date", undefined],
    ["a use outside the list", "body.use", "newsletter"],
    ["fewer than three other factors",
      "body.results.otherFactors", [{ factor: "Rain", evidence: "None" }]],
    ["a cost that is not Money", "body.results.businessResult.costPerOutcome",
      42],
    ["a source with no verifier", "body.evidenceAndLimits.sources.0.verifiedBy",
      undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});

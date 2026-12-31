import { describe, expect, it } from "vitest";
import { MarketingCommunityRules } from "../src/marketing-art-community-rules";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("community-rules");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCommunityRules, withPath(good, p, v));

describe("community-rules", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCommunityRules.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing duty cover", "body.scopeAndVoice.dutyHours.cover"],
    ["a missing early review trigger",
      "body.escalationPaths.earlyReviewTrigger"],
    ["a missing disclosure",
      "body.machineBoundaries.automationDisclosure"],
    ["a missing other-language rule",
      "body.scopeAndVoice.channelsAndLanguages.otherLanguages"],
  ])("rejects %s, at its path", (_n, p) => {
    expect(path(p, undefined)).toBe(p);
  });
  it.each([
    ["a window that is text", "body.responseMatrix.0.window", "24 h any hour"],
    ["a handler that is not listed", "body.responseMatrix.1.handler",
      "robot"],
    ["a level above four", "body.escalationPaths.levels.0.level", 5],
    ["an end date in words", "body.machineBoundaries.sendAlone.0.endsOn",
      "end of March"],
    ["a deadline that is text", "body.escalationPaths.levels.0.deadline",
      "2 hours"],
    ["a keyword review date in words",
      "body.moderationRules.keywordReviewDate", "next month"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["two words to avoid", "body.scopeAndVoice.brandVoice.avoid",
      ["cure", "best"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  it("is released at any level: sending alone is gated on the action",
    () => {
      for (const level of [0, 1, 2]) {
        expect(path("envelope.release.level", level))
          .not.toBe("envelope.release.level");
      }
    });
});

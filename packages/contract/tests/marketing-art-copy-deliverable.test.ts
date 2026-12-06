import { describe, expect, it } from "vitest";
import {
  MarketingCopyDeliverable,
} from "../src/marketing-art-copy-deliverable";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("copy-deliverable");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCopyDeliverable, withPath(good, p, v));

describe("copy-deliverable", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCopyDeliverable.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing reader", "body.brief.reader", undefined],
    ["a stage outside the list", "body.brief.awarenessStage.stage", "aware"],
    ["a count that is text", "body.assets.0.headline.0.count", "19"],
    ["a claim type outside the list", "body.claimsLog.0.type", "opinion"],
    ["a review date in words", "body.voiceOfCustomer.phrasesUsed.0.date",
      "April"],
    ["no assets", "body.assets", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a headline over its limit", () => {
    const p = "body.assets.0.headline.0.count";
    expect(path(p, 31)).toBe(p);
  });
  it("accepts a test plan that says no test", () => {
    const ok = withPath(good, "body.testPlan",
      { noTest: "single placement" });
    expect(MarketingCopyDeliverable.safeParse(ok).success).toBe(true);
  });
});

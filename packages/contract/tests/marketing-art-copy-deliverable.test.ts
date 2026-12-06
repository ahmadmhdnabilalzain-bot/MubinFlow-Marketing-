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
    ["a claim status outside the list", "body.claimsLog.0.status", "done"],
    ["a register that is a word",
      "body.assets.1.arabicRegisterDigitsAndRoute", "light MSA"],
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
  it("rejects an Arabic body without its gloss", () => {
    const p = "body.assets.1.body.0.gloss";
    expect(path(p, undefined)).toBe(p);
  });
  it("accepts a test plan that is not applicable", () => {
    const ok = withPath(good, "body.testPlan",
      { notApplicable: "single placement" });
    expect(MarketingCopyDeliverable.safeParse(ok).success).toBe(true);
  });
  describe("the optional claim-check fields", () => {
    const row = "body.claimsLog.0";
    it("accepts each field present and each absent", () => {
      for (const f of ["evidence", "dateChecked", "confidence",
        "usageDecision", "qualifier"]) {
        const r = MarketingCopyDeliverable.safeParse(
          withPath(good, `${row}.${f}`, undefined));
        expect(r.success, f).toBe(true);
      }
    });
    it("holds the fields in the pack's example", () => {
      const c = good.body.claimsLog[0];
      expect(c.evidence).toBeTruthy();
      expect(c.confidence).toBeTruthy();
      expect(c.usageDecision).toBeTruthy();
    });
    it.each([
      ["a confidence outside the list", `${row}.confidence`, "sure"],
      ["a decision outside the list", `${row}.usageDecision`, "keep"],
      ["a date in words", `${row}.dateChecked`, "Monday"],
    ])("rejects %s, at its path", (_n, p, value) => {
      expect(path(p, value)).toBe(p);
    });
  });
});

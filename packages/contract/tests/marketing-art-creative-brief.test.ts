import { describe, expect, it } from "vitest";
import { MarketingCreativeBrief } from "../src/marketing-art-creative-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("creative-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCreativeBrief, withPath(good, p, v));

describe("creative-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCreativeBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing tension", "body.tensionAndInsight.tension", undefined],
    ["a count that is text", "body.deliverables.0.count", "1"],
    ["an owner that is not an agent", "body.deliverables.0.owner", "Hessa"],
    ["a due date that is words", "body.deliverables.0.due", "Monday"],
    ["a language mix given for one language",
      "body.toneAndVoice.languageMix", "English first"],
    ["a round due that is words", "body.reference.roundDates.0.due", "Monday"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["a proposition of 21 words", "body.proposition.proposition",
      Array(21).fill("w").join(" ")],
    ["two traits", "body.toneAndVoice.traits",
      [{ is: "a", isNot: "b" }, { is: "c", isNot: "d" }]],
    ["two on-brief references", "body.references.onBrief",
      [{ reference: "a", reason: "b" }, { reference: "c", reason: "d" }]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  describe("the optional blueprint fields", () => {
    const without = (p: string) => withPath(good, p, undefined);
    it("accepts each field present and each absent", () => {
      for (const p of [
        "body.reference.businessOwner", "body.reference.approver",
        "body.objective.viewerAction", "body.audience.awareness",
        "body.deliverables.0.platform", "body.deliverables.0.duration",
        "body.messagesAndProof", "body.requiredAssets",
        "body.claimSources",
      ]) {
        expect(MarketingCreativeBrief.safeParse(without(p)).success, p)
          .toBe(true);
      }
    });
    it("accepts a duration range on a video row", () => {
      const row = good.body.deliverables.find((d: any) => d.duration);
      expect(row.duration.minSeconds).toBeLessThanOrEqual(
        row.duration.maxSeconds);
      expect(MarketingCreativeBrief.safeParse(good).success).toBe(true);
    });
    it("holds the fields in the pack's example", () => {
      const b = good.body;
      expect(b.audience.awareness.stage).toBeTruthy();
      expect(b.messagesAndProof.length).toBeGreaterThan(0);
      expect(b.requiredAssets.length).toBeGreaterThan(0);
      expect(b.claimSources.length).toBeGreaterThan(0);
    });
    it.each([
      ["an awareness stage outside the list", "body.audience.awareness.stage",
        "aware"],
      ["a duration that runs backwards", "body.deliverables.0.duration",
        { minSeconds: 30, maxSeconds: 10 }],
      ["a required asset of an unknown kind",
        "body.requiredAssets.0.kind", "crowd"],
      ["a message without proof", "body.messagesAndProof.0.proof", undefined],
      ["a claim source without its limit", "body.claimSources.0.limit",
        undefined],
    ])("rejects %s, at its path", (_n, p, value) => {
      expect(path(p, value)).toBe(p);
    });
  });
});

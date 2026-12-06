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
    ["a proposition of 21 words", "body.proposition.proposition",
      Array(21).fill("w").join(" ")],
    ["a language mix missing for both", "body.toneAndVoice.languageMix",
      undefined],
    ["two traits", "body.toneAndVoice.traits",
      [{ is: "a", isNot: "b" }, { is: "c", isNot: "d" }]],
    ["two on-brief references", "body.references.onBrief",
      [{ reference: "a", reason: "b" }, { reference: "c", reason: "d" }]],
    ["a round due that is words", "body.reference.roundDates.0.due", "Monday"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});

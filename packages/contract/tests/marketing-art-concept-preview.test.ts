import { describe, expect, it } from "vitest";
import { MarketingConceptPreview }
  from "../src/marketing-art-concept-preview";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("concept-preview");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingConceptPreview, withPath(good, p, v));

describe("concept-preview (LEDGER 4qe, 4qf)", () => {
  it("accepts the pack's example", () => {
    const r = MarketingConceptPreview.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no preview at all", "body.previews", [], "body.previews"],
    ["a preview that passed with no image", "body.previews.0.image",
      undefined, "body.previews"],
    ["a held concept with no reasons", "body.previews.1.reasons", [],
      "body.previews"],
    ["a concept twice", "body.previews.1.concept", "warm-ledger",
      "body.previews"],
    ["an outcome that is neither", "body.previews.0.outcome", "maybe",
      "body.previews.0.outcome"],
    ["a record not built from the concept", "envelope.builtFrom", [],
      "envelope.builtFrom"],
  ])("refuses %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
});

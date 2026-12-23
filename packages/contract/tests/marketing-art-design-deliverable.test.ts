import { describe, expect, it } from "vitest";
import {
  MarketingDesignDeliverable,
} from "../src/marketing-art-design-deliverable";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("design-deliverable");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingDesignDeliverable, withPath(good, p, v));

describe("design-deliverable", () => {
  it("accepts the pack's example", () => {
    const r = MarketingDesignDeliverable.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing job", "body.summary.job", undefined],
    ["a media type outside the list", "body.assets.files.0.mediaType", "gif"],
    ["a colour that is not hex",
      "body.designSpecification.colour.swatches.0.hex", "cream"],
    ["a contrast ratio that is text",
      "body.designSpecification.colour.pairs.0.ratio", "8.6:1"],
    ["a changelog date in words", "body.changelog.0.date", "6 December"],
    ["a register outside the list", "body.summary.register.style", "plain"],
    ["a reader that is not an agent", "body.variationMatrix.metric.readBy",
      "somebody"],
    ["a rights date in words", "body.rights.fonts.0.date", "November"],
    ["a missing limits line", "body.summary.limits", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("takes a message and action over 20 words (rule 4za)", () => {
    const p = "body.summary.messageAndAction";
    expect(path(p, Array(21).fill("word").join(" "))).toBe("");
  });
  it("rejects a document without its brand-guidelines", () => {
    const refs = (good as any).envelope.builtFrom
      .filter((r: any) => r.artifact !== "brand-guidelines");
    expect(path("envelope.builtFrom", refs)).toBe("envelope.builtFrom");
  });
});

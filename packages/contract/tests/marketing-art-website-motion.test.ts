import { describe, expect, it } from "vitest";
import { MarketingWebsiteMotion }
  from "../src/marketing-art-website-motion";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-motion");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteMotion, withPath(good, p, v));

describe("website-motion", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteMotion.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["one concept only", "body.concepts", [good.body.concepts[0]],
      "body.concepts"],
    ["a concept with no preview", "body.previews",
      good.body.previews.slice(0, 2), "body.previews"],
    ["a winner that is not a concept", "body.choice.winner", "spin",
      "body.choice.winner"],
    ["a winner the quality reviewer did not agree to", "body.checks",
      good.body.checks.filter((c: { by: string }) =>
        c.by !== "quality-reviewer"), "body.checks"],
    ["an approval by someone else", "body.choice.approvedBy",
      "web-developer", "body.choice.approvedBy"],
    ["a client approval", "envelope.clientApproval", {
      name: "Dr Najma", role: "owner", date: "2027-06-24", proof: "mail" },
      "envelope.clientApproval"],
    ["a document not built from the visuals", "envelope.builtFrom",
      [{ artifact: "brand-guidelines", version: 1 }],
      "envelope.builtFrom"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
  it.each([
    ["a preview over twenty seconds", "body.previews.0.seconds", 40,
      "body.previews.0.seconds"],
  ])("takes %s: no limit (4za)", (_n, p, v, at) => {
    expect(path(p, v)).toBe("");
  });
});

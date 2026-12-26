import { describe, expect, it } from "vitest";
import { MarketingWebsiteDesign }
  from "../src/marketing-art-website-design";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-design");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteDesign, withPath(good, p, v));

describe("website-design", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteDesign.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["words in the picture", "body.pages.0.words", "in-picture",
      "body.pages.0.words"],
    ["a page the quality reviewer did not agree to", "body.checks",
      good.body.checks.filter((c: { by: string }) =>
        c.by !== "quality-reviewer"), "body.checks"],
    ["an approval by someone else", "body.approval.approvedBy",
      "web-developer", "body.approval.approvedBy"],
    ["a client approval", "envelope.clientApproval", {
      name: "Dr Najma", role: "owner", date: "2027-06-24", proof: "mail" },
      "envelope.clientApproval"],
    ["a design not built from the visuals", "envelope.builtFrom",
      [{ artifact: "website-copy", version: 1 }], "envelope.builtFrom"],
  ] as [string, string, unknown, string][])("rejects %s", (_n, p, v, at) => {
    expect(path(p, v)).toBe(at);
  });
});

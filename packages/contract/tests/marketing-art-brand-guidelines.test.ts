import { describe, expect, it } from "vitest";
import {
  MarketingBrandGuidelines,
} from "../src/marketing-art-brand-guidelines";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("brand-guidelines");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingBrandGuidelines, withPath(good, p, v));

describe("brand-guidelines", () => {
  it("accepts the pack's example", () => {
    const r = MarketingBrandGuidelines.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing file list", "body.logoSystem.fileList", undefined],
    ["a ratio that is text", "body.colour.contrast.0.ratio", "15.6"],
    ["a hex that is not a hex", "body.colour.colours.0.hex", "orange"],
    ["a sign-off by the wrong agent", "envelope.signOff.by", "copywriter"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["four misuse examples", "body.logoSystem.misuseExamples",
      ["a", "b", "c", "d"]],
    ["two personality traits", "body.purposeAndPersonality.traits",
      [{ is: "a", not: "b" }, { is: "c", not: "d" }]],
    ["four references", "body.imagery.references",
      (good.body as any).imagery.references.slice(0, 4)],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});

describe("the approved line is a candidate (LEDGER 4ll)", () => {
  const p = "body.purposeAndPersonality.positioningLineUse";
  it("may be marked a candidate, never a rule", () => {
    expect(path(p, "candidate")).toBe("");
    expect(path(p, "verbatim")).toBe(p);
  });
});

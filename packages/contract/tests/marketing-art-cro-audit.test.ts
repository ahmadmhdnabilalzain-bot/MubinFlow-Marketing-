import { describe, expect, it } from "vitest";
import { MarketingCroAudit } from "../src/marketing-art-cro-audit";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("cro-audit");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCroAudit, withPath(good, p, v));

describe("cro-audit", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCroAudit.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing diagnosis", "body.verdict.diagnosis", undefined],
    ["visitors that are text", "body.funnelNumbers.steps.0.visitors", "31,500"],
    ["a score of 6", "body.findings.0.impact.score", 6],
    ["a model that is words", "body.scope.model", "local services"],
    ["a check that is not listed", "body.uaeAndBilingualChecks.0.check",
      "colours"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([[2], [4]])("takes %i top changes (rule 4za)", (n) => {
    const list = Array.from({ length: n },
      () => good.body.verdict.topThreeChanges[0]);
    expect(path("body.verdict.topThreeChanges", list)).toBe("");
  });
  it("rejects no top changes, at the list", () => {
    expect(path("body.verdict.topThreeChanges", []))
      .toBe("body.verdict.topThreeChanges");
  });
  it("rejects a missing check row, at the list", () => {
    const rows = good.body.uaeAndBilingualChecks.slice(1);
    expect(path("body.uaeAndBilingualChecks", rows))
      .toBe("body.uaeAndBilingualChecks");
  });
  it("rejects a data window that ends before it starts", () => {
    expect(path("body.scope.dataWindow",
      { from: "2026-12-02", to: "2026-10-08" }))
      .toBe("body.scope.dataWindow.to");
  });
});

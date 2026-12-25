import { describe, expect, it } from "vitest";
import { MarketingCroAudit } from "../src/marketing-art-cro-audit";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("cro-audit");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCroAudit, withPath(good, p, v));

describe("cro-audit", () => {
  it("accepts a failing audit with its finding", () => {
    const r = MarketingCroAudit.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing summary", "body.verdict.summary", undefined],
    ["a build that is missing", "body.scope.build", ""],
    ["an owner who fixes no page", "body.findings.0.owner",
      "graphic-designer"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("a verdict agrees with its findings", () => {
    expect(path("body.verdict.result", "pass")).toBe("body.verdict.result");
    expect(path("body.findings", [])).toBe("body.verdict.result");
  });
});

import { describe, expect, it } from "vitest";
import { MarketingQaReport } from "../src/marketing-art-qa-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("qa-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingQaReport, withPath(good, p, v));

describe("qa-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingQaReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing verdict", "body.result.verdict", undefined],
    ["a width that is text", "body.devicesAndBrowsers.0.widthPx", "375 px"],
    ["seconds that are text", "body.forms.0.seconds", "40"],
    ["a severity that is not listed", "body.defects.0.severity", "huge"],
    ["a review by a non-reviewer", "envelope.reviews.0.by", "copywriter"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([["blocker", 1], ["major", 0], ["minor", 5]])(
    "rejects a %s count that differs from the defects table",
    (sev, n) => {
      const at = `body.result.${sev}`;
      expect(path(at, n)).toBe(at);
    });
});

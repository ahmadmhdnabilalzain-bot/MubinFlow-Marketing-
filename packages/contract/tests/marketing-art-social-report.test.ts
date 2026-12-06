import { describe, expect, it } from "vitest";
import { MarketingSocialReport } from "../src/marketing-art-social-report";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("social-report");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingSocialReport, withPath(good, p, v));

describe("social-report", () => {
  it("accepts the pack's example", () => {
    const r = MarketingSocialReport.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing week start", "body.verdict.weekStart", undefined],
    ["a count that is text", "body.whatHappened.published", "6"],
    ["a confidence that is a number", "body.findings.0.confidence", 1],
    ["a week that starts on a Tuesday", "body.verdict.weekStart",
      "2027-04-13"],
    ["a week that ends late", "body.verdict.weekEnd", "2027-04-19"],
    ["a miss with no cause", "body.whatHappened.misses", []],
    ["two top posts", "body.whatHappened.topThree",
      [{ post: "a", reason: "b" }, { post: "c", reason: "d" }]],
  ])("rejects %s, at its path", (name, p, value) => {
    const want: Record<string, string> = {
      "a week that starts on a Tuesday": "body.verdict.weekStart",
    };
    expect(path(p, value)).toBe(want[name] ?? p);
  });
});

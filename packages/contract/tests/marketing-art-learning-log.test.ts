import { describe, expect, it } from "vitest";
import { MarketingLearningLog } from "../src/marketing-art-learning-log";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("learning-log");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLearningLog, withPath(good, p, v));

describe("learning-log", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLearningLog.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing period", "body.period", undefined],
    ["a period that is a date", "body.period", "2027-02-01"],
    ["a test with one variant", "body.tests.0.variants", ["roast date"]],
    ["a test date in words", "body.tests.0.start", "8 February"],
    ["a basis outside the list", "body.findings.0.basis", "hunch"],
    ["a correction seen once", "body.recurringCorrections.0.times", 1],
    ["a correction from nobody", "body.recurringCorrections.0.cameBackFrom",
      []],
    ["a withdrawn month in words", "body.withdrawn.0.learnedIn", "January"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a sample that is text and a result outside the list", () => {
    expect(path("body.tests.0.sample", "6100")).toBe("body.tests");
    expect(path("body.tests.0.result", "won")).toBe("body.tests");
  });
  it("rejects a winner from a sample that is not enough", () => {
    const p = "body.tests.0.result";
    expect(path("body.tests.0.enough", false)).toBe(p);
  });
  it("rejects adopting a test that has no winner", () => {
    const p = "body.tests.1.decision";
    expect(path(p, "adopt")).toBe(p);
  });
  it("rejects a test that ends before it starts", () => {
    const p = "body.tests.0.end";
    expect(path(p, "2027-02-01")).toBe(p);
  });
  it("rejects an assumption marked high", () => {
    const p = "body.findings.3.sure";
    expect(path(p, "high")).toBe(p);
  });
  it("rejects a test id used twice", () => {
    const p = "body.tests.1.testId";
    expect(path(p, "T-0201")).toBe(p);
  });
  it("rejects a log without the period's performance report", () => {
    const refs = (good as any).envelope.builtFrom
      .filter((r: any) => r.artifact !== "performance-report");
    expect(path("envelope.builtFrom", refs)).toBe("envelope.builtFrom");
  });
  it("accepts a period with no test, no correction, nothing withdrawn", () => {
    let d = withPath(good, "body.tests", { notApplicable: "none ran" });
    d = withPath(d, "body.recurringCorrections", { notApplicable: "none" });
    d = withPath(d, "body.withdrawn", { notApplicable: "none" });
    expect(MarketingLearningLog.safeParse(d).success).toBe(true);
  });
});

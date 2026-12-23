import { describe, expect, it } from "vitest";
import { MarketingSop } from "../src/marketing-art-sop";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("sop");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingSop, withPath(good, p, v));

describe("sop", () => {
  it("accepts the pack's example", () => {
    const r = MarketingSop.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no purpose", "body.purpose", undefined],
    ["an owner that is not an agent", "body.identity.owner", "Mariam"],
    ["a review date that is words", "body.identity.reviewDate", "June"],
    ["a step with no done condition", "body.steps.0.doneWhen", undefined],
    ["a signer that is not an agent", "body.changeLog.0.signer", "a person"],
    ["a version that is not v and a number", "body.changeLog.0.version",
      "v1.0"],
    ["a retention that is words", "body.outputsAndRecords.retentionMonths",
      "a year"],
    ["a test date that is words", "body.testRecord.date", "today"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["six steps", "body.steps", good.body.steps.slice(0, 6)],
    ["sixteen steps", "body.steps",
      Array.from({ length: 16 }, () => good.body.steps[0])],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
});

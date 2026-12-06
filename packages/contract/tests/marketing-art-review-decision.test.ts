import { describe, expect, it } from "vitest";
import {
  MarketingReviewDecision,
} from "../src/marketing-art-review-decision";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("review-decision");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingReviewDecision, withPath(good, p, v));

describe("review-decision", () => {
  it("accepts the pack's example", () => {
    const r = MarketingReviewDecision.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing what-works", "body.whatWorks", undefined],
    ["a version that is text", "body.decision.version", "v02"],
    ["a cultural date that is words", "body.culturalLine.date", "14 April"],
    ["issues out of rank order", "body.issues.1.rank", 3],
    ["an incomplete log naming nothing", "body.rightsLine.missing", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a missing reason, at the issues", () => {
    expect(path("body.issues.0.reason", undefined)).toBe("body.issues");
  });
  it("rejects a criterion not listed, at the issues", () => {
    expect(path("body.issues.0.criterion", "taste")).toBe("body.issues");
  });
  it("rejects six issues", () => {
    const six = Array.from({ length: 6 }, (_v, i) =>
      ({ ...(good.body as any).issues[0], rank: i + 1 }));
    expect(path("body.issues", six)).toBe("body.issues");
  });
});

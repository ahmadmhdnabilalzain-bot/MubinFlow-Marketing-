import { describe, expect, it } from "vitest";
import {
  MarketingReviewDecision,
} from "../src/marketing-art-review-decision";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("review-decision");
const scored = loadFixture("review-decision-scored");
const A = "body.attentionReview";
const at = (d: unknown, p: string, v: unknown) =>
  firstIssuePath(MarketingReviewDecision, withPath(d, p, v));
const rows = (scored as any).body.attentionReview.onViewer;
const failing = (scored as any).body.attentionReview.fields
  .map((x: any, i: number) => i === 2 ? { ...x, verdict: "fail" } : x);

describe("a failed field leaves one choice", () => {
  it.each(["sign-off", "sign-off-with-changes"])(
    "rejects %s when a field fails", (what) => {
      let d = withPath(scored, `${A}.fields`, failing);
      d = withPath(d, "body.decision.decision", what);
      d = withPath(d, "body.issues", (good as any).body.issues);
      expect(firstIssuePath(MarketingReviewDecision, d))
        .toBe("body.decision.decision");
    });
  it("accepts sign-off-with-changes when all six pass", () => {
    const d = withPath(scored, "body.decision.decision",
      "sign-off-with-changes");
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
  });
});

describe("the platform expert read", () => {
  it("accepts the social media manager's read", () => {
    expect(MarketingReviewDecision.safeParse(scored).success).toBe(true);
  });
  it("accepts the creative director's, marked as its own", () => {
    let d = withPath(scored, `${A}.platformExpertRead.by`,
      "creative-director");
    d = withPath(d, `${A}.platformExpertRead.ownRead`, true);
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
  });
  it("rejects the creative director's read not marked", () => {
    expect(at(scored, `${A}.platformExpertRead.by`, "creative-director"))
      .toBe(`${A}.platformExpertRead.ownRead`);
  });
  it("rejects a mark on the social media manager's read", () => {
    expect(at(scored, `${A}.platformExpertRead.ownRead`, true))
      .toBe(`${A}.platformExpertRead.ownRead`);
  });
  it("rejects a read that is text, and one by anyone else", () => {
    expect(at(scored, `${A}.platformExpertRead`, "read it")).not.toBe("");
    expect(at(scored, `${A}.platformExpertRead.by`, "copywriter"))
      .not.toBe("");
  });
});

describe("the viewer's words are the host's", () => {
  it("rejects a report that is not a hash", () => {
    expect(at(scored, `${A}.viewer`, { report: "the film is fine" }))
      .not.toBe("");
  });
  it("rejects answers typed by the agent", () => {
    expect(at(scored, `${A}.viewer`, { aboutAfterTwoSeconds: "beans" }))
      .not.toBe("");
  });
  it("accepts none with a reason and no rows", () => {
    let d = withPath(scored, `${A}.viewer`, { none: "a text-only post" });
    d = withPath(d, `${A}.onViewer`, []);
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
  });
  it("rejects none with rows, and a report without rows", () => {
    expect(at(scored, `${A}.viewer`, { none: "a text-only post" }))
      .toBe(`${A}.onViewer`);
    expect(at(scored, `${A}.onViewer`, [])).toBe(`${A}.onViewer`);
  });
  it("rejects a question twice or a row on another question", () => {
    expect(at(scored, `${A}.onViewer`,
      [rows[0], rows[0], rows[2]])).toBe(`${A}.onViewer`);
    expect(at(scored, `${A}.onViewer.0.question`, "motion"))
      .not.toBe("");
  });
  it("rejects a stance outside the two, and no reason", () => {
    expect(at(scored, `${A}.onViewer.1.stance`, "agrees")).not.toBe("");
    expect(at(scored, `${A}.onViewer.1.reason`, undefined)).not.toBe("");
  });
  it("accepts an overrule with its reason", () => {
    const d = withPath(scored, `${A}.onViewer.1.stance`, "overrules");
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
  });
});

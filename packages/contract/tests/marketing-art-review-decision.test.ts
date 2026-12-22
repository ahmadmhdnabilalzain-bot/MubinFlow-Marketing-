import { describe, expect, it } from "vitest";
import {
  MarketingReviewDecision,
} from "../src/marketing-art-review-decision";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("review-decision");
const scored = loadFixture("review-decision-scored");
const pathS = (p: string, v: unknown) =>
  firstIssuePath(MarketingReviewDecision, withPath(scored, p, v));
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
  it("takes six issues in rank order (rule 4za)", () => {
    const six = Array.from({ length: 6 }, (_v, i) =>
      ({ ...(good.body as any).issues[0], rank: i + 1 }));
    expect(path("body.issues", six)).toBe("");
  });
  it("accepts the decision with and without the release record", () => {
    const keys = ["releaseScorecard", "criticalFailuresChecked", "finalWatch"];
    let d: unknown = good;
    for (const k of keys) d = withPath(d, `body.${k}`, undefined);
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
    const s = MarketingReviewDecision.safeParse(scored);
    expect(s.success ? [] : s.error.issues).toEqual([]);
  });
  it.each([
    ["a pass mark of 80", "body.releaseScorecard.passMark", 80],
    ["an aspect outside the six", "body.releaseScorecard.aspects.0.aspect",
      "taste"],
    ["a weight that is not the aspect's",
      "body.releaseScorecard.aspects.0.weight", 12],
    ["points over the weight", "body.releaseScorecard.aspects.5.points",
      11],
    ["a total that is not the sum", "body.releaseScorecard.total", 90],
    ["a failure outside the eight",
      "body.criticalFailuresChecked.checks.0.failure", "ugly"],
    ["an answer outside the list", "body.finalWatch.answers.0.answer", "maybe"],
    ["a question above ten", "body.finalWatch.answers.0.question", 11],
    ["a missing timecode", "body.finalWatch.answers.0.timecode", undefined],
    ["an answerer outside the two",
      "body.finalWatch.answers.0.answeredBy", "agent"],
  ])("rejects %s, inside its section", (_n, p, value) => {
    const section = p.split(".").slice(0, 2).join(".");
    expect(pathS(p, value).startsWith(section)).toBe(true);
  });
  it("rejects a sign-off below the pass mark", () => {
    let d = withPath(scored, "body.releaseScorecard.passMark", 90);
    d = withPath(d, "body.releaseScorecard.aspects.3.points", 10);
    d = withPath(d, "body.releaseScorecard.total", 87);
    expect(firstIssuePath(MarketingReviewDecision, d))
      .toBe("body.decision.decision");
  });
  it("rejects a sign-off with an area not scored", () => {
    let d = withPath(scored, "body.releaseScorecard.aspects.3.points",
      { notScored: "Arabic lettering held for a person" });
    d = withPath(d, "body.releaseScorecard.total", 77);
    expect(firstIssuePath(MarketingReviewDecision, d))
      .toBe("body.decision.decision");
  });
  it("rejects a sign-off with a critical failure found", () => {
    const d = withPath(scored,
      "body.criticalFailuresChecked.checks.2.found", true);
    expect(firstIssuePath(MarketingReviewDecision, d))
      .toBe("body.decision.decision");
  });
  it("rejects a sign-off with a no or an unsure in the final watch", () => {
    const d = withPath(scored, "body.finalWatch.answers.4.answer", "unsure");
    expect(firstIssuePath(MarketingReviewDecision, d))
      .toBe("body.decision.decision");
  });
  it("accepts a decline with a critical failure found", () => {
    let d = withPath(scored,
      "body.criticalFailuresChecked.checks.2.found", true);
    d = withPath(d, "body.decision.decision", "decline");
    d = withPath(d, "body.issues", (good as any).body.issues);
    d = withPath(d, "body.rightsLine", (good as any).body.rightsLine);
    expect(MarketingReviewDecision.safeParse(d).success).toBe(true);
  });
  it("rejects a failure found that was not checked", () => {
    let d = withPath(scored,
      "body.criticalFailuresChecked.checks.2.found", true);
    d = withPath(d, "body.criticalFailuresChecked.checks.2.checked", false);
    d = withPath(d, "body.decision.decision", "decline");
    expect(firstIssuePath(MarketingReviewDecision, d)).not.toBe("");
  });
  it("rejects a question answered twice in the final watch", () => {
    const p = "body.finalWatch.answers";
    expect(pathS("body.finalWatch.answers.1.question", 1)).toBe(p);
  });
  it("rejects a scorecard that names four references, at them", () => {
    const four = (scored as any).body.releaseScorecard.references.slice(0, 4);
    expect(pathS("body.releaseScorecard.references", four))
      .toBe("body.releaseScorecard.references");
  });
  it("rejects a scorecard that names no references", () => {
    expect(pathS("body.releaseScorecard.references", undefined)
      .startsWith("body.releaseScorecard")).toBe(true);
  });
  it("rejects five references where two are the same company", () => {
    const d = withPath(scored, "body.releaseScorecard.references.4.company",
      " REFERENCE company one ");
    expect(firstIssuePath(MarketingReviewDecision, d))
      .toBe("body.releaseScorecard.references");
  });
});

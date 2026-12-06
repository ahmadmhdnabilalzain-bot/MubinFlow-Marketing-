import { describe, expect, it } from "vitest";
import {
  MarketingContentCalendar,
} from "../src/marketing-art-content-calendar";
import { MarketingCreativeBrief } from "../src/marketing-art-creative-brief";
import {
  MarketingCopyDeliverable,
} from "../src/marketing-art-copy-deliverable";
import { MarketingVideoBrief } from "../src/marketing-art-video-brief";
import {
  MarketingDesignDeliverable,
} from "../src/marketing-art-design-deliverable";
import {
  MarketingVideoDeliverable,
} from "../src/marketing-art-video-deliverable";
import { MarketingReviewDecision } from "../src/marketing-art-review-decision";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

type S = { safeParse(v: unknown): { success: boolean; error?: any } };
const single: [string, S, string][] = [
  ["video-brief", MarketingVideoBrief, "body.attentionCase"],
  ["design-deliverable", MarketingDesignDeliverable, "body.attentionCase"],
  ["video-deliverable", MarketingVideoDeliverable, "body.attentionCase"],
];

describe("the case for attention is required", () => {
  it.each(single)("%s: no case, a one-word hook, no origin", (id, S, p) => {
    const good = loadFixture(id);
    expect(firstIssuePath(S, withPath(good, p, undefined))).toBe(p);
    expect(firstIssuePath(S, withPath(good, `${p}.hook`, "Hi")))
      .toBe(`${p}.hook`);
    expect(firstIssuePath(S, withPath(good, `${p}.origin.finding`, undefined)))
      .toBe(`${p}.origin.finding`);
    expect(firstIssuePath(S, withPath(good, `${p}.opens`, "x")))
      .not.toBeUndefined();
  });
  it.each(single)("%s: a reason to share is text or none with a why",
    (id, S, p) => {
      const good = loadFixture(id);
      const q = `${p}.share`;
      expect(firstIssuePath(S, withPath(good, q, { none: "no use" }))).toBe("");
      expect(firstIssuePath(S, withPath(good, q, { none: "" }))).not.toBe("");
      expect(firstIssuePath(S, withPath(good, q, undefined))).toBe(q);
    });
  it("calendar: every post has a case, with the hook of its message", () => {
    const good = loadFixture("content-calendar");
    const p = "body.postAttentionCase";
    expect(firstIssuePath(MarketingContentCalendar,
      withPath(good, p, undefined))).toBe(p);
    expect(firstIssuePath(MarketingContentCalendar,
      withPath(good, `${p}.0.case.hook`, "A different hook, then")))
      .toBe(`${p}.0.case.hook`);
    const rows = (good as any).body.postAttentionCase.slice(1);
    expect(firstIssuePath(MarketingContentCalendar, withPath(good, p, rows)))
      .toBe(p);
  });
  it("calendar and brief and copy: built from the brand guidelines", () => {
    for (const [id, S] of [["content-calendar", MarketingContentCalendar],
      ["creative-brief", MarketingCreativeBrief],
      ["copy-deliverable", MarketingCopyDeliverable]] as [string, S][]) {
      const good = loadFixture(id) as any;
      const rest = good.envelope.builtFrom
        .filter((r: any) => r.artifact !== "brand-guidelines");
      expect(firstIssuePath(S, withPath(good, "envelope.builtFrom", rest)))
        .toBe("envelope.builtFrom");
    }
  });
  it("brief: three different routes, a chosen one that is among them", () => {
    const good = loadFixture("creative-brief") as any;
    const p = "body.attentionCase";
    const routes = good.body.attentionCase.routes;
    const two = routes.slice(0, 2);
    expect(firstIssuePath(MarketingCreativeBrief,
      withPath(good, `${p}.routes`, two))).toBe(`${p}.routes`);
    expect(firstIssuePath(MarketingCreativeBrief,
      withPath(good, `${p}.chosen`, "Another")))
      .toBe(`${p}.chosen`);
    const twin = routes.map((r: any) => ({ ...r, route: routes[0].route }));
    expect(firstIssuePath(MarketingCreativeBrief,
      withPath(good, `${p}.routes`, twin))).toBe(`${p}.routes`);
  });
  it("copy: every asset has a case", () => {
    const good = loadFixture("copy-deliverable") as any;
    const rows = good.body.attentionCase.slice(1);
    expect(firstIssuePath(MarketingCopyDeliverable,
      withPath(good, "body.attentionCase", rows)))
      .toBe("body.attentionCase");
  });
});

describe("the review gives a verdict on each field", () => {
  const good = loadFixture("review-decision") as any;
  const p = "body.attentionReview";
  it("rejects a field missing, and six fields that repeat one", () => {
    const f = good.body.attentionReview.fields;
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(good, `${p}.fields`, f.slice(1)))).not.toBe("");
    const same = f.map((x: any) => ({ ...x, field: "hook" }));
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(good, `${p}.fields`, same))).toBe(`${p}.fields`);
  });
  it("rejects a sign-off when a field failed", () => {
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(good, "body.decision.decision", "sign-off")))
      .toBe("body.decision.decision");
    const scored = loadFixture("review-decision-scored") as any;
    const f = scored.body.attentionReview.fields
      .map((x: any, i: number) => i === 0 ? { ...x, verdict: "fail" } : x);
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(scored, `${p}.fields`, f))).toBe("body.issues");
  });
  it("accepts a viewer not asked, with its reason; not an empty review", () => {
    const ok = withPath(good, `${p}.viewerAnswers`, { notAsked: "no file" });
    expect(MarketingReviewDecision.safeParse(ok).success).toBe(true);
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(good, p, undefined))).toBe(p);
    expect(firstIssuePath(MarketingReviewDecision,
      withPath(good, p, { notApplicable: "no piece" })))
      .not.toBe("");
  });
});

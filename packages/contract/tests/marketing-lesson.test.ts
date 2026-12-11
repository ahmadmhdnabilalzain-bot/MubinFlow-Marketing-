import { describe, expect, it } from "vitest";
import {
  MARKETING_TOOLS, MarketingLesson, MarketingLessonProposeInput,
  MarketingReviewRecordInput, marketingLongestQuote,
} from "../src";

const base = { client: "demo-bakery", scope: "client" as const,
  roles: ["copywriter"], artifacts: [], trigger: "return",
  ground: "taste", rule: "Do keep the price in the first line.",
  evidence: "copy-v1-p1" };

describe("the lesson record", () => {
  it("takes a Do rule and an empty artifact list", () => {
    expect(MarketingLessonProposeInput.safeParse(base).success).toBe(true);
  });
  it("refuses an empty role list, an odd ground and a bad rule", () => {
    for (const o of [{ roles: [] }, { ground: "revision" },
      { rule: "Never use slang." }, { rule: "Do " + "a".repeat(298) },
      { trigger: "chat" }]) {
      expect(MarketingLessonProposeInput.safeParse({ ...base, ...o })
        .success, JSON.stringify(o)).toBe(false);
    }
  });
  it("measures quotations", () => {
    expect(marketingLongestQuote('Do not say "hello there".')).toBe(11);
    expect(marketingLongestQuote("Do not quote anyone.")).toBe(0);
  });
  it("keeps the counters whole numbers", () => {
    const l = { ...base, id: "5f1d0c7e-3a52-4b8a-9c11-0a1b2c3d4e5f",
      status: "proposed", proposedBy: "creative-director",
      createdAt: "2026-12-06T09:00:00.000Z", hits: 0, repeats: 0,
      held: 0 };
    expect(MarketingLesson.safeParse(l).success).toBe(true);
    expect(MarketingLesson.safeParse({ ...l, hits: -1 }).success)
      .toBe(false);
  });
  it("is in the tools, and a return may name a lesson", () => {
    for (const n of ["lesson_propose", "lesson_decide", "lesson_list"]) {
      expect(Object.keys(MARKETING_TOOLS)).toContain(n);
    }
    expect(MarketingReviewRecordInput.safeParse({ client: "c",
      ref: { artifact: "client-brief", version: 1 }, verdict: "agree",
      lesson: "5f1d0c7e-3a52-4b8a-9c11-0a1b2c3d4e5f" }).success)
      .toBe(true);
  });
});

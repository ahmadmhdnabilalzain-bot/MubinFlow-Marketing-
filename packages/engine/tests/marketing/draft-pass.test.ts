import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, type MarketingAgentId,
} from "@payroll/contract";
import { marketingDraftJudge } from "../../src/marketing/draft-judge";
import { marketingMovesOf } from "../../src/marketing/lifecycle-moves";
import { marketingApplyMove } from "../../src/marketing/status";
import { envelope, facts, TODAY } from "./helpers";
import { marks } from "./marks";

// Each of the five, with the seat that scores it.
const FIVE = [
  ["proposal-draft", "quality-reviewer"],
  ["proposal", "quality-reviewer"],
  ["client-update", "quality-reviewer"],
  ["concept-cards", "quality-reviewer"],
  ["card-preview", "creative-director"],
] as const;

const moveFacts = { client: "test-client", today: TODAY, level: 1,
  major: false } as never;

describe.each(FIVE)("%s leaves draft only on a scored pass", (id, judge) => {
  const e = MARKETING_ARTIFACTS.find((a) => a.id === id)!;
  const maker = e.producer as MarketingAgentId;
  const env = envelope(e, { status: "draft", author: maker });
  const pass = { kind: "review" as const, by: judge as MarketingAgentId,
    verdict: "agree" as const, date: TODAY };

  it("is scored by a seat that did not make it", () => {
    expect(marketingDraftJudge(id, maker)).toBe(judge);
    expect(judge).not.toBe(maker);
  });
  it("is asked of that seat before anything else", () => {
    const steps = marketingMovesOf({ artifact: e.id, version: 1,
      status: "draft", clientApproved: false }, moveFacts);
    // With no Arabic in it, the Arabic editor is not asked.
    const others = e.reviewers.filter((r) => r !== judge && r !== maker
      && r !== "arabic-editor");
    expect(steps.map((s) => [s.kind, s.by])).toEqual(
      [judge, ...others].map((by) => ["review", by]));
  });
  it("takes no pass without scores, and one with them", () => {
    const bare = marketingApplyMove(env, pass, facts(e));
    expect(!bare.ok && bare.code).toBe("rubric-scores");
    const low = marketingApplyMove(env, { ...pass, scores: marks(id)
      .map((s) => ({ ...s, score: 8 })) }, facts(e));
    expect(!low.ok && low.code).toBe("rubric-scores");
    const scored = marketingApplyMove(env, { ...pass, scores: marks(id) },
      facts(e));
    expect(scored.ok && scored.envelope.status).toBe("draft");
    expect(scored.ok && scored.envelope.reviews).toHaveLength(1);
  });
  it("waits for every reviewer its row lists", () => {
    const listed = e.reviewers.filter((r) => r !== judge && r !== maker);
    if (listed.length === 0) return;
    const scored = envelope(e, { status: "draft", author: maker,
      reviews: [{ by: pass.by, verdict: "agree", date: TODAY,
        scores: marks(id) }] });
    const r = marketingApplyMove(scored, { kind: "release", level: 1,
      date: TODAY, by: "person" } as never,
    { ...facts(e), carriesArabic: true });
    expect(r.ok).toBe(false);
  });
  it("is neither released nor shown unscored", () => {
    for (const kind of ["release", "show"] as const) {
      const r = marketingApplyMove(env, { kind, level: 1, date: TODAY,
        by: kind === "show" ? "account-manager" : "person" } as never,
      facts(e));
      expect(r.ok).toBe(false);
    }
  });
});

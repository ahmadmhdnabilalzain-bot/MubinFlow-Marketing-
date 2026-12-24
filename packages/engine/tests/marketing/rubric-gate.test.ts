import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, type MarketingAgentId, marketingPassRefusal,
  marketingRubricOf,
} from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import { envelope, facts, TODAY } from "./helpers";
import org from "../../../../org/deliverable-rubrics.json";

const full = (artifact: string, score = 9) => marketingRubricOf(artifact)
  .map((l) => ({ line: l.line, score }));

describe("a client-facing pass is scored by its rubric", () => {
  it("has lines for every client-facing deliverable", () => {
    const bare = org.clientFacing.filter((a) =>
      marketingRubricOf(a).length === 0);
    expect(bare).toEqual([]);
  });
  it("refuses a deliverable without a rubric", () => {
    const planted = { pass: 90, clientFacing: ["brand-film-poster"],
      kinds: {} };
    expect(marketingPassRefusal("brand-film-poster", [], planted))
      .toContain("has no rubric");
  });
  it("refuses a pass without scores, or with a line left out", () => {
    expect(marketingPassRefusal("social-report", undefined))
      .toContain("scores each rubric line");
    expect(marketingPassRefusal("social-report",
      full("social-report").slice(1))).toContain("True figures");
  });
  it("refuses a pass below the mark and takes one at it", () => {
    expect(marketingPassRefusal("social-report",
      full("social-report", 8))).toContain("80 of 100");
    expect(marketingPassRefusal("social-report",
      full("social-report"))).toBeNull();
  });
  it("asks the signer for them where the row names no reviewer", () => {
    const e = MARKETING_ARTIFACTS.find((a) => a.id === "client-brief")!;
    const env = envelope(e, { status: "in-review" });
    const pass = { kind: "sign-off" as const,
      by: e.signOff as MarketingAgentId, date: TODAY };
    const bare = marketingApplyMove(env, pass, facts(e));
    expect(!bare.ok && bare.code).toBe("rubric-scores");
    const scored = marketingApplyMove(env,
      { ...pass, scores: full("client-brief") }, facts(e));
    expect(scored.ok && scored.envelope.status).toBe("signed-off");
  });
  it("asks the senior pass after two returns for scores too", () => {
    const e = MARKETING_ARTIFACTS.find((a) => a.id === "client-brief")!;
    const env = envelope(e, { status: "in-review", returns: 2,
      reviews: [{ by: "quality-reviewer", verdict: "agree", date: TODAY,
        scores: full("client-brief") }] });
    const r = marketingApplyMove(env, { kind: "sign-off", date: TODAY,
      by: e.signOff as MarketingAgentId }, facts(e));
    expect(!r.ok && r.code).toBe("rubric-scores");
  });
  it("lets proof be left out of a website, and asks nothing inside", () => {
    expect(marketingPassRefusal("website-build", full("website-build")
      .filter((s) => s.line !== "proof"))).toBeNull();
    expect(marketingPassRefusal("task-log", undefined)).toBeNull();
  });
});

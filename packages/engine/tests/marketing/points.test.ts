import { describe, expect, it } from "vitest";
import { change } from "./change-parts";
import {
  marketingCarryOver, marketingChangedSections, marketingSignPoints,
  marketingUnanswered,
} from "../../src/marketing/points";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { envelope, facts, signer } from "./helpers";
import { MARKETING_ARTIFACTS, MarketingServiceId } from "@payroll/contract";

const e = MARKETING_ARTIFACTS.find((a) => a.id === "website-concept-pictures")!;
const who: string = e.reviewers[0]!;
const D = "2026-12-04";
const blocking = (id: string, ground = "fact", section = "summary") =>
  ({ id, ...change("t"), rule: "r", kind: "blocking" as const, ground,
    section });
const move = (m: Record<string, unknown>) =>
  m as unknown as MarketingMove;
const review = (env: ReturnType<typeof envelope>, extra: object,
  by: string = who) => marketingApplyMove(env, move({ kind: "review", by,
  date: D, ...extra }), facts(e));
const base = (over: object = {}) => envelope(e, { status: "in-review",
  reviews: [], ...over });

describe("a review's verdict follows from its points", () => {
  it("is change with a blocking point and agree with none", () => {
    const a = review(base(), { points: [blocking("a")] });
    expect(a.ok && a.envelope.reviews[0]!.verdict).toBe("change");
    const b = review(base(), { points: [{ ...blocking("n"),
      kind: "note", ground: undefined }] });
    expect(b.ok && b.envelope.reviews[0]!.verdict).toBe("agree");
  });
  it("refuses a verdict the points do not make", () => {
    const r = review(base(), { verdict: "agree",
      points: [blocking("a")] });
    expect(!r.ok && r.code).toBe("verdict-mismatch");
  });
  it("refuses a point id already in the document", () => {
    const env = base({ ledger: [{ ...blocking("a"), by: who, version: 1,
      state: "fixed" }] });
    const r = review(env, { points: [blocking("a")] });
    expect(!r.ok && r.code).toBe("point-duplicate");
  });
});

describe("a reviewer answers for its own earlier points", () => {
  const led = [{ ...blocking("a"), by: who, version: 1,
    state: "open" as const }];
  const later = () => base({ returns: 1, changed: ["summary"],
    ledger: led, version: 2 });
  it("closes each, and refuses one left unclosed", () => {
    const r = review(later(), {});
    expect(!r.ok && r.code).toBe("points-unclosed");
    const k = review(later(), { closes: [{ point: "a", how: "fixed" }] });
    expect(k.ok && k.envelope.ledger![0]!.state).toBe("fixed");
    expect(k.ok && k.envelope.reviews[0]!.verdict).toBe("agree");
  });
  it("counts a point kept, and stays blocking", () => {
    const k = review(later(), { closes: [{ point: "a",
      how: "not-fixed" }] });
    expect(k.ok && k.envelope.ledger![0]!.notFixed).toBe(1);
    expect(k.ok && k.envelope.ledger![0]!.state).toBe("open");
    expect(k.ok && k.envelope.reviews[0]!.verdict).toBe("change");
  });
  it("refuses to close another reviewer's point", () => {
    const r = review(later(), { closes: [{ point: "a", how: "fixed" }] },
      e.reviewers[1]!);
    expect(!r.ok && r.code).toBe("point-unknown");
  });
  it("allows a new blocking point only on a ground of a later round", () => {
    const closes = [{ point: "a", how: "fixed" }];
    const ok = (p: object) => review(later(), { closes, points: [p] });
    expect(ok(blocking("b", "figure")).ok).toBe(false);
    expect(ok(blocking("b", "fact")).ok).toBe(true);
    expect(ok(blocking("b", "rule")).ok).toBe(true);
    expect(ok(blocking("b", "revision", "summary")).ok).toBe(true);
    expect(ok(blocking("b", "revision", "ask")).ok).toBe(false);
    expect(review(base(), { points: [blocking("b", "revision")] }).ok)
      .toBe(false);
  });
});

describe("the signer, the count of returns and the carry-over", () => {
  it("gives the step to the signer after three returns", () => {
    const f = { major: false, conditions: [], client: "walk-client",
      period: "2026-12-01-31d", today: "2026-12-20", level: 1 as const,
      scope: MarketingServiceId.options };
    const steps = (returns: number) => {
      const r = marketingNextSteps([{ artifact: e.id, version: 3,
        status: "in-review", clientApproved: false, returns,
        reviewedBy: [] }], f);
      if (!r.ok) throw new Error(r.message);
      return r.steps.filter((s) => s.artifact === e.id)
        .map((s) => `${s.kind} ${s.by}`);
    };
    expect(steps(2).length).toBeGreaterThan(1);
    expect(steps(2).every((s) => s.startsWith("review"))).toBe(true);
    expect(steps(3)).toEqual([`sign-off ${e.signOff}`]);
  });
  it("keeps every open point of a pass as recorded", () => {
    const env = base({ ledger: [{ ...blocking("a"), by: who, version: 1,
      state: "open" }] });
    expect(marketingSignPoints(env, signer(e), [])).toEqual({
      missing: ["a"] });
    const s = marketingSignPoints(env, signer(e), ["a"]);
    expect("ledger" in s && s.ledger[0]!.state).toBe("recorded");
  });
  it("names the sections changed and the points unanswered", () => {
    expect(marketingChangedSections({ a: 1, b: 2 }, { a: 1, b: 3, c: 1 }))
      .toEqual(["b", "c"]);
    const env = base({ ledger: [{ ...blocking("a"), by: who, version: 1,
      state: "open" }] });
    expect(marketingUnanswered(env, [])).toEqual(["a"]);
    expect(marketingUnanswered(env, ["a"])).toEqual([]);
  });
  it("carries an agreed review only past an untouched part", () => {
    const [x, y, z] = e.reviewers;
    const env = base({ reviews: [
      { by: x, verdict: "agree", date: D, touches: ["tiers"] },
      { by: y, verdict: "agree", date: D, touches: ["summary"] },
      { by: z, verdict: "agree", date: D }] });
    const c = marketingCarryOver(env, ["summary"], D);
    expect(c.reviews.map((r) => r.by)).toEqual([x]);
    expect(c.reviews[0]!.carried).toBe(1);
  });
});

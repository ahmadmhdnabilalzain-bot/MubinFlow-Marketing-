import { describe, expect, it } from "vitest";
import {
  MARKETING_SCREENS,
  MARKETING_STANDING_RELEASES,
  MarketingStandingRelease,
} from "@payroll/contract";
import {
  marketingOnSwitch,
  marketingStandingFromPlan,
} from "../../src/marketing/standing-plan";
import type { MarketingPlanStandingInput }
  from "../../src/marketing/standing-plan";
import { CLIENT, uid, usage } from "./outward-kit";

const kindOf = (id: string) => MARKETING_STANDING_RELEASES
  .find((k) => k.id === id)!;
const baseDocs = [...new Set(MARKETING_SCREENS.plan.standing
  .map((k) => kindOf(k).basedOn))].map((artifact) => ({ artifact,
  version: 2 }));
const approval = (over: object = {}) => ({ id: uid(1), client: CLIENT,
  period: "2026-12", approvedBy: { userId: "u-1", name: "Faisal",
    role: "client-owner" }, approvedAt: "2026-12-03T08:00:00Z",
  budgets: { contentCreating: "3000.00", boostingAndOthers: "1500.00" },
  multiplier: "3", documents: baseDocs, standingReleases: [],
  charge: uid(2), ...over });
const input = (over: object = {}): MarketingPlanStandingInput => ({
  approval: approval() as never, replies: "agents", level: 2,
  releasedOn: "2026-12-03", ...over });
const made = (i: MarketingPlanStandingInput) => {
  const r = marketingStandingFromPlan(i);
  if (!r.ok) throw new Error(r.message);
  return r;
};
const kinds = (r: ReturnType<typeof made>) => r.create.map((x) => x.kind);

describe("standing releases from a plan", () => {
  it("creates each listed release at level 2, valid records", () => {
    const r = made(input());
    expect(kinds(r).sort()).toEqual(
      [...MARKETING_SCREENS.plan.standing].sort());
    for (const rec of r.create) {
      expect(MarketingStandingRelease.safeParse(rec).success).toBe(true);
      expect(rec).toMatchObject({ client: CLIENT, level: 2,
        status: "active", end: "2026-12-31", start: "2026-12-03",
        releasedOn: "2026-12-03" });
    }
    expect(r.skipped).toEqual([]);
  });
  it("gives every paid one the boosting budget as its budget limit", () => {
    const r = made(input());
    const paid = ["released-paid-plan", "budget-and-bid-limits",
      "budget-move-limits"];
    for (const rec of r.create) {
      expect(rec.limits?.budgetCap).toBe(paid.includes(rec.kind)
        ? "1500.00" : undefined);
    }
  });
  it("at level 1 skips what starts at level 2, with the reason", () => {
    const r = made(input({ level: 1 }));
    const high = MARKETING_SCREENS.plan.standing
      .filter((k) => kindOf(k).fromLevel === 2);
    expect(high.length).toBeGreaterThan(0);
    for (const k of high) {
      expect(r.skipped).toContainEqual(expect.objectContaining({
        kind: k, code: "level-too-low" }));
      expect(kinds(r)).not.toContain(k);
    }
    expect(r.create.every((x) => x.level === 1)).toBe(true);
  });
  it("at level 0 creates nothing", () => {
    const r = made(input({ level: 0 }));
    expect(r.create).toEqual([]);
    expect(r.skipped.length).toBe(MARKETING_SCREENS.plan.standing.length);
  });
  it("creates the reply rules only when the agents reply", () => {
    for (const replies of ["client", null] as const) {
      const r = made(input({ replies }));
      expect(kinds(r)).not.toContain("reply-rules");
      expect(r.skipped).toContainEqual(expect.objectContaining({
        kind: "reply-rules", code: "replies-not-agents" }));
    }
    expect(kinds(made(input()))).toContain("reply-rules");
  });
  it("skips a release whose base document is not in the approval", () => {
    const docs = baseDocs.filter((d) => d.artifact !== "content-calendar");
    const r = made(input({ approval: approval({ documents: docs }) }));
    expect(r.skipped).toContainEqual(expect.objectContaining({
      kind: "released-content-calendar", code: "base-document-missing" }));
    expect(kinds(r)).not.toContain("released-content-calendar");
  });
  it("skips the paid ones when the boosting budget is zero", () => {
    const a = approval({ budgets: { contentCreating: "3000.00",
      boostingAndOthers: "0.00" } });
    const r = made(input({ approval: a as never }));
    expect(r.skipped.filter((s) => s.code === "no-boosting-budget")
      .map((s) => s.kind).sort()).toEqual(["budget-and-bid-limits",
      "budget-move-limits", "released-paid-plan"]);
  });
  it("dates to the period and never starts before the approval", () => {
    const early = made(input({ approval: approval({
      approvedAt: "2026-11-20T08:00:00Z" }) as never,
      releasedOn: "2026-11-20" }));
    expect(early.create[0]).toMatchObject({ start: "2026-12-01",
      releasedOn: "2026-11-20" });
    const late = made(input({ approval: approval({
      approvedAt: "2027-01-02T08:00:00Z" }) as never,
      releasedOn: "2027-01-02" }));
    expect(late.create).toEqual([]);
    expect(late.skipped.every((s) => s.code === "period-over")).toBe(true);
  });
  it("takes the stated words from the documents, else points to them", () => {
    const r = made(input({ stated: { "released-content-calendar": {
      platforms: "instagram", slots: "mon-9" } } }));
    const cal = r.create.find((x) => x.kind === "released-content-calendar");
    expect(cal?.states).toMatchObject({ platforms: "instagram",
      slots: "mon-9" });
    expect(cal?.states.limits).toMatch(/content-calendar version 2/);
    expect(cal?.basedOn).toEqual({ artifact: "content-calendar",
      version: 2 });
  });
  it("is the same for the same input, and refuses a bad plan", () => {
    expect(made(input())).toEqual(made(input()));
    expect(marketingStandingFromPlan({ ...input(),
      approval: { id: "x" } as never })).toMatchObject({ ok: false,
      code: "invalid-request" });
  });
  it("makes valid ids for a long client name", () => {
    const client = "a".repeat(63);
    const r = made(input({ approval: approval({ client }) as never }));
    expect(r.create.every((x) => x.id.length <= 80)).toBe(true);
  });
});

describe("when the level changes", () => {
  const plan = () => ({ approval: approval() as never, replies:
    "agents" as const });
  const held = (level: 1 | 2) => made(input({ level })).create;
  const nothing = (rs: readonly MarketingStandingRelease[]) => rs
    .filter((x) => x.limits?.budgetCap !== undefined)
    .map((x) => usage(x, { amountSpent: "0.00" }));
  const sw = (from: 0 | 1 | 2, to: 0 | 1 | 2, records = held(2),
    usages: object[] | null = null) => {
    const r = marketingOnSwitch({ plan: plan(), from, to,
      today: "2026-12-10", records,
      usage: (usages ?? nothing(records)) as never });
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  it("2 to 1 ends the level-2 records and issues those at level 1", () => {
    const r = sw(2, 1);
    expect(r.end.sort()).toEqual(held(2).map((x) => x.id).sort());
    expect(r.issue.every((x) => x.level === 1
      && x.start === "2026-12-10")).toBe(true);
    expect(r.issue.map((x) => x.kind)).not.toContain("released-paid-plan");
    expect(r.issue.map((x) => x.kind)).toContain("released-content-calendar");
  });
  it("1 to 2 keeps the level-1 records and issues the level-2 ones", () => {
    const r = sw(1, 2, held(1));
    expect(r.end).toEqual([]);
    expect(r.issue.map((x) => x.kind)).toEqual(["released-paid-plan"]);
  });
  it("to level 0 ends every active record and issues none", () => {
    const r = sw(2, 0);
    expect(r.end.length).toBe(held(2).length);
    expect(r.issue).toEqual([]);
  });
  it("0 to 1 issues all the level-1 ones afresh", () => {
    const r = sw(0, 1, []);
    expect(r.issue.length).toBe(held(1).length);
  });
  it("no change ends and issues nothing", () => {
    const r = sw(2, 2);
    expect(r.end).toEqual([]);
    expect(r.issue).toEqual([]);
  });
  it("takes what was spent off the budget limit of a paid record", () => {
    const old = held(2);
    const paid = old.find((x) => x.kind === "budget-and-bid-limits")!;
    const r = sw(2, 1, old, [...nothing(old.filter((x) => x !== paid)),
      usage(paid, { amountSpent: "400.50" })]);
    const again = r.issue.find((x) => x.kind === "budget-and-bid-limits")!;
    expect(again.limits?.budgetCap).toBe("1099.50");
  });
  it("never leaves the budget limit negative", () => {
    const old = held(2);
    const paid = old.find((x) => x.kind === "budget-and-bid-limits")!;
    const r = sw(2, 1, old, [...nothing(old.filter((x) => x !== paid)),
      usage(paid, { amountSpent: "9000.00" })]);
    const again = r.issue.find((x) => x.kind === "budget-and-bid-limits")!;
    expect(again.limits?.budgetCap).toBe("0.00");
  });
  it("ended or revoked records are not ended again", () => {
    const old = held(2).map((x) => ({ ...x, status: "ended" as const }));
    expect(sw(2, 1, old).end).toEqual([]);
  });
});

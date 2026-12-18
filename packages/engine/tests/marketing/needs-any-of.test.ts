// A need that another document may meet (`anyOf`): a generation plan
// starts from a signed production plan, or from a landing page build of
// the same piece that is in progress. No other row changes its rule.
import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingPlanTriggers } from "../../src/marketing/plan-triggers";
import { FULL_SCOPE } from "./walkthrough-kit";

const have = (artifact: string, status: string, key?: string) => ({
  artifact, version: 1, status, clientApproved: true, period: "2026-12-01-31d",
  ...(key ? { key } : {}) });
const ask = (docs: object[], key: string) => marketingCanStart(
  "generation-plan" as never, docs as never, { scope: FULL_SCOPE,
    period: "2026-12-01-31d", key, conditions: ["piece-is-generated"] });
const names = (r: ReturnType<typeof ask>) => r.missing.map((m) => m.artifact);

describe("a generation plan starts from a build in progress", () => {
  it("starts from a signed production plan, as before", () => {
    expect(ask([have("production-plan", "signed-off", "k1")], "k1").ok)
      .toBe(true);
  });
  it("waits for the production plan when there is nothing else", () => {
    const r = ask([], "k1");
    expect(r.ok).toBe(false);
    expect(names(r)).toEqual(["production-plan"]);
  });
  it("starts from a landing page build of the same piece", () => {
    expect(ask([have("landing-page-build", "draft", "k1")], "k1").ok)
      .toBe(true);
    expect(ask([have("landing-page-build", "signed-off", "k1")], "k1").ok)
      .toBe(true);
  });
  it("does not start from the build of another piece", () => {
    const r = ask([have("landing-page-build", "draft", "k2")], "k1");
    expect(r.ok).toBe(false);
    expect(names(r)).toEqual(["production-plan"]);
  });
  it("does not start from a production plan only in draft", () => {
    expect(ask([have("production-plan", "draft", "k1")], "k1").ok)
      .toBe(false);
  });
});

describe("only two documents have an alternative", () => {
  // qa-report may start from a landing-page-build or a website-build.
  it("lists two `anyOf` in the whole lifecycle", () => {
    const rows = Object.entries(MARKETING_LIFECYCLE) as unknown as
      [string, { needs: { anyOf?: unknown }[] }][];
    const withAny = rows.filter(([, r]) => r.needs.some((n) => n.anyOf))
      .map(([id]) => id);
    expect(withAny.sort()).toEqual(["generation-plan", "qa-report"]);
  });
});

describe("a landing page spec that declares generated pictures", () => {
  const spec = (declares?: string[]) => ({ artifact: "landing-page-spec",
    version: 1, status: "signed-off", period: "2026-12-01-31d", key: "lp-one",
    body: { firstScreen: declares ? { declares } : {} } });
  const of = (docs: object[]) => marketingPlanTriggers(docs as never)
    .map((t) => `${t.artifact}:${t.key}`).sort();
  it("starts the build and the generation plan of its key", () => {
    expect(of([spec(["piece-is-generated"])])).toEqual(
      ["generation-plan:lp-one", "landing-page-build:lp-one"]);
  });
  it("carries the declaration as the trigger's condition", () => {
    const t = marketingPlanTriggers([spec(["piece-is-generated"])] as never)
      .find((x) => x.artifact === "generation-plan");
    expect(t?.conditions).toEqual(["piece-is-generated"]);
  });
  it("starts only the build when it declares nothing", () => {
    expect(of([spec()])).toEqual(["landing-page-build:lp-one"]);
    expect(of([spec([])])).toEqual(["landing-page-build:lp-one"]);
  });
  it("starts nothing before it is signed off", () => {
    const d = { ...spec(["piece-is-generated"]), status: "in-review" };
    expect(of([d])).toEqual([]);
  });
});

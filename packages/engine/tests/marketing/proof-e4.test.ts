import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
  MarketingServiceId,
  MarketingStatus,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingServiceOf } from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type {
  MarketingHaveDoc,
  MarketingNextFacts,
  MarketingStep,
} from "../../src/marketing/lifecycle";
import { MARKETING_CONDITIONS } from "../../src/marketing/conditions";
import {
  docOf, facts, heldFor, PERIOD, scopeOf, stepsOf, take,
} from "./e4-kit";

const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
const product = new Map(MARKETING_ARTIFACTS.map((a) => [a.id, a.inProduct]));
const WHENS = [...MARKETING_CONDITIONS.keys()];

const docArb = fc.record({
  artifact: fc.constantFrom(...ids), version: fc.integer({ min: 1, max: 3 }),
  status: fc.constantFrom(...MarketingStatus.options),
  clientApproved: fc.boolean(),
  period: fc.constantFrom("2026-10", "2026-11", "2026-12"),
  approved: fc.boolean(),
}) as fc.Arbitrary<MarketingHaveDoc>;
const haveArb = fc.array(docArb, { maxLength: 40 });
const factsArb: fc.Arbitrary<MarketingNextFacts> = fc.record({
  scope: fc.subarray([...MarketingServiceId.options]).map((s) =>
    ["always", ...s.filter((x) => x !== "always")] as never),
  level: fc.constantFrom(0, 1, 2) as fc.Arbitrary<0 | 1 | 2>,
  major: fc.boolean(), conditions: fc.subarray(WHENS),
}).map((f) => facts(f));

const key = (s: MarketingStep) => [s.kind, s.artifact, s.version,
  s.period ?? "", s.by,
  s.person ?? "", s.screen ?? ""].join("|");

/** Every promise a list of steps makes, checked against the gates. */
function valid(have: readonly MarketingHaveDoc[], f: MarketingNextFacts):
  MarketingStep[] {
  const r = marketingNextSteps(have, f);
  expect(r.ok).toBe(true);
  const steps = r.ok ? r.steps : [];
  expect(marketingNextSteps(have, f)).toEqual(r);
  expect(new Set(steps.map(key)).size).toBe(steps.length);
  const starts = steps.filter((s) => s.kind === "start");
  if (f.level === 0) expect(starts).toEqual([]);
  for (const s of steps) {
    const service = marketingServiceOf(s.artifact);
    expect(service !== undefined && f.scope.includes(service)).toBe(true);
    expect(product.get(s.artifact)).toBe(true);
    if (s.kind !== "start") {
      expect(have.some((d) => d.artifact === s.artifact
        && d.version === s.version && d.period === s.period)).toBe(true);
    }
  }
  for (const s of starts) {
    const o = { scope: f.scope, period: f.period, conditions: f.conditions,
      version: (s.version === 2 ? 2 : 1) as 1 | 2 };
    expect(marketingCanStart(s.artifact, have, o).ok).toBe(true);
  }
  const per = new Map<string, number>();
  for (const s of steps.filter((x) => x.kind !== "start"
    && x.kind !== "review")) {
    const k = `${s.artifact}/${s.version}/${s.period}`;
    per.set(k, (per.get(k) ?? 0) + 1);
  }
  for (const n of per.values()) expect(n).toBe(1);
  return steps;
}

describe("every step proposed can be taken", () => {
  it("holds for any scope, period, level, conditions and documents", () => {
    fc.assert(fc.property(haveArb, factsArb, (have, f) => {
      valid(have, f);
    }), { numRuns: 1500 });
  });
  it("and after taking any one, the next list is valid and fresh", () => {
    fc.assert(fc.property(haveArb, factsArb, fc.nat(), (have, f, pick) => {
      const steps = valid(have, f);
      if (steps.length === 0) return;
      const s = steps[pick % steps.length]!;
      const after = take(have, s);
      const next = valid(after, f);
      expect(next.map(key)).not.toContain(key(s));
    }), { numRuns: 1500 });
  });
});

/** Walks a client to the end: takes the first (or last) step until
 * none is left, returning every document made. */
function run(scope: MarketingNextFacts["scope"], last: boolean) {
  const f = facts({ scope, conditions: heldFor(scope) });
  let have: MarketingHaveDoc[] = [];
  for (let i = 0; i < 600; i += 1) {
    const steps = valid(have, f);
    if (steps.length === 0) return have;
    have = take(have, last ? steps[steps.length - 1]! : steps[0]!);
  }
  throw new Error("the walk did not finish");
}

describe("a client with only organic social", () => {
  const scope = scopeOf({ budgets: { contentCreating: "1000.00",
    boostingAndOthers: "0.00" } });
  it("is in scope for organic social and always only", () => {
    expect(scope).toEqual(["always", "organic-social"]);
  });
  it.each([false, true])("reaches its monthly report (last: %s)", (last) => {
    const have = run(scope, last);
    const report = have.find((d) => d.artifact === "client-report");
    expect(report?.status).toBe("released");
    for (const d of have) {
      expect(scope).toContain(marketingServiceOf(d.artifact));
    }
  });
});

describe("every scope the data allows can be walked to the end", () => {
  it.each([["always"], ["always", "organic-social"],
    ["always", "paid", "paid-social"], ["always", "paid", "paid-search",
      "search-keywords"], ["always", "organic-social", "paid",
      "paid-social", "paid-search", "search-keywords"]])("%j", (...scope) => {
    const have = run(scope as never, false);
    expect(have.length).toBeGreaterThan(5);
    expect(have.every((d) => d.status === "released"
      || d.status === "signed-off" || d.status === "draft")).toBe(true);
  });
});

describe("level 0", () => {
  it("starts nothing new, whatever exists", () => {
    fc.assert(fc.property(haveArb, factsArb, (have, f) => {
      const steps = stepsOf(have, { ...f, level: 0 });
      expect(steps.some((s) => s.kind === "start")).toBe(false);
    }), { numRuns: 500 });
  });
  it("a document can still be approved there", () => {
    const have = [docOf("budget-allocation", { status: "signed-off" })];
    expect(stepsOf(have, { level: 0 })).toMatchObject([
      { kind: "client-approve" }]);
  });
});

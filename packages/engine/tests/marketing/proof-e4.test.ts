import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
  MARKETING_SCREENS,
  MarketingServiceId,
  MARKETING_SERVICES,
  MarketingStatus,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import {
  marketingIsoWeek,
  marketingLifecycleRow,
  marketingServiceOf,
} from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type {
  MarketingHaveDoc,
  MarketingNextFacts,
  MarketingStep,
} from "../../src/marketing/lifecycle";
import { marketingPlanClosure } from "../../src/marketing/common";
import { MARKETING_TRIGGERED } from "../../src/marketing/triggers";
import { MARKETING_CONDITIONS } from "../../src/marketing/conditions";
import {
  docOf, facts, heldFor, PERIOD, scopeOf, stepsOf, take,
} from "./e4-kit";

const SLOW = 120_000;
const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
const product = new Map(MARKETING_ARTIFACTS.map((a) => [a.id, a.inProduct]));
const WHENS = [...MARKETING_CONDITIONS.keys()];
const triggeredIds = ids.filter((id) => MARKETING_TRIGGERED.includes(
  marketingLifecycleRow(id)!.cadence as never));
const DAYS = ["2026-12-07", "2026-12-13", "2026-12-14", "2026-12-31"];

const docArb = fc.record({
  artifact: fc.constantFrom(...ids), version: fc.integer({ min: 1, max: 3 }),
  status: fc.constantFrom(...MarketingStatus.options),
  clientApproved: fc.boolean(),
  period: fc.constantFrom("2026-10-01-31d", "2026-11-01-31d", "2026-12-01-31d"),
  key: fc.constantFrom("k1", "k2", "2026-W50"),
  approved: fc.boolean(),
}) as fc.Arbitrary<MarketingHaveDoc>;
const haveArb = fc.uniqueArray(docArb, { maxLength: 30,
  selector: (d) => `${d.artifact}/${d.version}/${d.period}/${d.key}` });
const triggerArb = fc.record({
  artifact: fc.constantFrom(...triggeredIds, "client-brief"),
  key: fc.constantFrom("k1", "k2"), period: fc.constantFrom("2026-11-01-31d",
    PERIOD), from: fc.constantFrom({ event: "client-request" },
    { event: "made-up" }, { document: { artifact: "client-brief",
      version: 1 } }),
});
const factsArb: fc.Arbitrary<MarketingNextFacts> = fc.record({
  scope: fc.subarray([...MarketingServiceId.options]).map((s) =>
    ["always", ...s.filter((x) => x !== "always")] as never),
  level: fc.constantFrom(0, 1, 2) as fc.Arbitrary<0 | 1 | 2>,
  hold: fc.constantFrom("no-plan", "paused", undefined),
  major: fc.boolean(), conditions: fc.subarray(WHENS),
  today: fc.constantFrom(...DAYS),
  triggers: fc.array(triggerArb, { maxLength: 6 }),
}).map(({ hold, ...f }) => facts({ ...f, ...(hold ? { hold } : {}) }));

const key = (s: MarketingStep) => [s.kind, s.artifact, s.version,
  s.period ?? "", s.key ?? "", s.by, s.person ?? "", s.screen ?? ""]
  .join("|");
const CLIENT_SIDE = ["client-approve", "release"];
const DRAFTING = ["submit", "review", "sign-off", "show"];
type Trig = { artifact: string; key: string; period: string };
const trigsOf = (f: MarketingNextFacts) => (f.triggers ?? []) as Trig[];

/** Every promise a list of steps makes, checked against the gates. */
function valid(have: readonly MarketingHaveDoc[], f: MarketingNextFacts):
  MarketingStep[] {
  const r = marketingNextSteps(have, f);
  expect(r.ok).toBe(true);
  const steps = r.ok ? r.steps : [];
  expect(marketingNextSteps(have, f)).toEqual(r);
  expect(new Set(steps.map(key)).size).toBe(steps.length);
  for (const s of steps) {
    const service = marketingServiceOf(s.artifact);
    const inScope = service !== undefined && f.scope.includes(service);
    expect(product.get(s.artifact)).toBe(true);
    if (!inScope) expect(CLIENT_SIDE).toContain(s.kind);
    if (f.level === 0 && s.kind === "start") {
      expect(f.hold === "no-plan" && marketingPlanClosure(f)
        .has(s.artifact)).toBe(true);
    } else if (f.level === 0) {
      const ok = DRAFTING.includes(s.kind) || (f.hold === "no-plan"
        && marketingPlanClosure(f).has(s.artifact));
      expect(ok, `${s.kind} ${s.artifact}`).toBe(true);
    }
    if (s.kind !== "start") {
      expect(have.some((d) => d.artifact === s.artifact
        && d.version === s.version && d.period === s.period
        && d.key === s.key)).toBe(true);
    }
  }
  starts(steps, have, f);
  return steps;
}

function starts(steps: MarketingStep[], have: readonly MarketingHaveDoc[],
  f: MarketingNextFacts) {
  const begun = steps.filter((s) => s.kind === "start");
  if (f.level === 0 && f.hold !== "no-plan") expect(begun).toEqual([]);
  for (const s of begun) {
    const trig = MARKETING_TRIGGERED.includes(marketingLifecycleRow(
      s.artifact)!.cadence as never);
    const week = marketingIsoWeek(f.today) ?? undefined;
    const o = { scope: f.scope, period: s.period ?? f.period,
      conditions: f.conditions, version: (s.version === 2 ? 2 : 1) as 1 | 2,
      ...(week ? { week } : {}),
      // A triggered start is judged with the key it is made for.
      ...(trig && s.key !== undefined ? { key: s.key } : {}) };
    expect(marketingCanStart(s.artifact, have, o).ok).toBe(true);
    if (trig) {
      expect(trigsOf(f).filter((t) => t.artifact === s.artifact
        && t.key === s.key && t.period === s.period).length)
        .toBeGreaterThan(0);
    }
  }
  for (const id of triggeredIds) {
    const n = begun.filter((s) => s.artifact === id).length;
    const t = new Set(trigsOf(f).filter((x) => x.artifact === id)
      .map((x) => `${x.period}/${x.key}`)).size;
    expect(n).toBeLessThanOrEqual(t);
  }
  if (trigsOf(f).length === 0) {
    expect(begun.some((s) => triggeredIds.includes(s.artifact))).toBe(false);
  }
}

describe("every step proposed can be taken", () => {
  it("holds for any scope, period, level, conditions and documents", () => {
    fc.assert(fc.property(haveArb, factsArb, (have, f) => {
      valid(have, f);
    }), { numRuns: 1500 });
  }, SLOW);
  it("and after taking any one, the next list is valid and fresh", () => {
    fc.assert(fc.property(haveArb, factsArb, fc.nat(), (have, f, pick) => {
      const steps = valid(have, f);
      if (steps.length === 0) return;
      const s = steps[pick % steps.length]!;
      const next = valid(take(have, s), f);
      expect(next.map(key)).not.toContain(key(s));
    }), { numRuns: 1500 });
  }, SLOW);
  it("holds for the seed that once found two keys apart", () => {
    fc.assert(fc.property(haveArb, factsArb, fc.nat(), (have, f, pick) => {
      const steps = valid(have, f);
      if (steps.length === 0) return;
      const s = steps[pick % steps.length]!;
      expect(valid(take(have, s), f).map(key)).not.toContain(key(s));
    }), { numRuns: 1500, seed: 1606092119 });
  }, SLOW);
  it("holds for fixed cases of two keys of one document", () => {
    const doc = (artifact: string, status: string, k: string, period =
      "2026-10-01-31d") => ({ artifact, version: 1, status,
        clientApproved: false,
      period, key: k, approved: false }) as MarketingHaveDoc;
    const ask = (artifact: string, k: string) => ({ artifact, key: k,
      period: PERIOD, from: { event: "client-request" } });
    const cases: [MarketingHaveDoc[], MarketingNextFacts][] = [
      // the shrunk counterexample of seed 1606092119
      [[doc("production-plan", "draft", "k2"),
        doc("production-plan", "signed-off", "k1")],
      facts({ level: 2, scope: ["always"], hold: "no-plan",
        triggers: [ask("video-deliverable", "k1")] })],
      [[doc("production-plan", "signed-off", "k2"),
        doc("production-plan", "draft", "k1")],
      facts({ level: 2, scope: ["always"], hold: "no-plan",
        triggers: [ask("video-deliverable", "k1"),
          ask("video-deliverable", "k2")] })],
      [[doc("production-plan", "signed-off", "k1", PERIOD),
        doc("production-plan", "signed-off", "k2", "2026-11-01-31d")],
      facts({ level: 1, conditions: heldFor(["always"]),
        triggers: [ask("video-deliverable", "k2"),
          ask("video-deliverable", "k1")] })],
      [[doc("creative-brief", "draft", "k1"),
        doc("creative-brief", "draft", "k2", PERIOD)],
      facts({ level: 2, scope: ["always"], hold: "no-plan",
        triggers: [ask("copy-deliverable", "k1"),
          ask("video-brief", "k2")] })],
    ];
    for (const [have, f] of cases) {
      const steps = valid(have, f);
      for (const s of steps) {
        expect(valid(take(have, s), f).map(key)).not.toContain(key(s));
      }
    }
  }, SLOW);
  it("the same documents in any order give the same list", () => {
    fc.assert(fc.property(haveArb, factsArb, fc.integer(), (have, f, seed) => {
      const shuffled = [...have].sort((a, b) =>
        ((a.version * 7919 + seed) % 13) - ((b.version * 7919 + seed) % 13)
        || JSON.stringify(a).localeCompare(JSON.stringify(b)));
      const a = marketingNextSteps(have, f);
      const b = marketingNextSteps([...shuffled].reverse(), f);
      expect(b).toEqual(a);
    }), { numRuns: 800 });
  }, SLOW);
});

/** Walks a client to the end: takes the first (or last) step until none
 * is left, then triggers the work the client's request calls for. */
function run(scope: MarketingNextFacts["scope"], last: boolean) {
  const base = facts({ scope, conditions: heldFor(scope) });
  const triggers: NonNullable<MarketingNextFacts["triggers"]> = [];
  const asked = new Set<string>();
  let have: MarketingHaveDoc[] = [];
  for (let i = 0; i < 900; i += 1) {
    const f = { ...base, triggers };
    const steps = valid(have, f);
    if (steps.length > 0) {
      have = take(have, last ? steps[steps.length - 1]! : steps[0]!);
      continue;
    }
    const more = triggeredIds.filter((id) => !asked.has(id)
      && scope.includes(marketingServiceOf(id) as never)
      && product.get(id));
    if (more.length === 0) return have;
    for (const id of more) {
      asked.add(id);
      triggers.push({ artifact: id, key: "k1", period: PERIOD,
        from: { event: "client-request" } });
    }
  }
  throw new Error("the walk did not finish");
}

/** The launch switch (4ri): services the product offers add to scope. */
const OFFERED = (id: string) => MARKETING_SERVICES.some((x) =>
  x.id === id && x.available);

describe("a client with only organic social", () => {
  const scope = scopeOf({ budgets: { contentCreating: "1000.00",
    boostingAndOthers: "0.00" } });
  it("is in scope for organic social and always only", () => {
    expect(scope).toEqual(["always", "organic-social",
      ...(OFFERED("search-optimisation") ? ["search-optimisation",
        "search-keywords"] : []),
      ...(OFFERED("logo-identity") ? ["logo-identity"] : [])]);
  });
  it.each([false, true])("reaches its monthly report (last: %s)", (last) => {
    const have = run(scope, last);
    const report = have.find((d) => d.artifact === "client-report");
    expect(report?.status).toBe("released");
    for (const d of have) {
      expect(scope).toContain(marketingServiceOf(d.artifact));
    }
  }, SLOW);
  it("with no trigger it never reaches it, and starts no triggered work",
    () => {
      const f = facts({ scope, conditions: heldFor(scope) });
      let have: MarketingHaveDoc[] = [];
      for (let i = 0; i < 300; i += 1) {
        const steps = valid(have, f);
        if (steps.length === 0) break;
        have = take(have, steps[0]!);
      }
      expect(have.some((d) => triggeredIds.includes(d.artifact))).toBe(false);
      expect(have.find((d) => d.artifact === "client-report")).toBeUndefined();
    });
});

describe("every scope the data allows can be walked to the end", () => {
  it.each([["always"], ["always", "organic-social"],
    ["always", "paid", "paid-social"], ["always", "paid", "paid-search",
      "search-keywords"], ["always", "organic-social", "paid",
      "paid-social", "paid-search", "search-keywords"]])("%j", (...scope) => {
    const have = run(scope as never, false);
    expect(have.length).toBeGreaterThan(5);
  }, SLOW);
});

describe("level 0", () => {
  it("paused, or with no reason, starts nothing new", () => {
    fc.assert(fc.property(haveArb, factsArb, (have, f) => {
      const steps = stepsOf(have, { ...f, level: 0, hold: "paused" });
      expect(steps.some((s) => s.kind === "start")).toBe(false);
    }), { numRuns: 500 });
  }, SLOW);
  it("a plan screen document is approved there only with no plan", () => {
    const have = [docOf("budget-allocation", { status: "signed-off" })];
    const non = (hold: "no-plan" | "paused") => stepsOf(have,
      { level: 0, hold }).filter((s) => s.kind !== "start");
    expect(non("no-plan")).toMatchObject([{ kind: "client-approve" }]);
    expect(non("paused")).toEqual([]);
  });
  it("the strategy and plan screens list some documents", () => {
    const s = MARKETING_SCREENS as unknown as Record<string,
      { documents?: unknown[] }>;
    expect((s.strategy?.documents ?? []).length).toBeGreaterThan(0);
    expect((s.plan?.documents ?? []).length).toBeGreaterThan(0);
  });
});

describe("the week", () => {
  it("is the ISO week of the local date", () => {
    expect(marketingIsoWeek("2026-12-07")).toBe("2026-W50");
    expect(marketingIsoWeek("2026-12-13")).toBe("2026-W50");
    expect(marketingIsoWeek("2026-12-14")).toBe("2026-W51");
    expect(marketingIsoWeek("2027-01-01")).toBe("2026-W53");
    expect(marketingIsoWeek("2024-12-30")).toBe("2025-W01");
    expect(marketingIsoWeek("2026-02-30")).toBeNull();
  });
});

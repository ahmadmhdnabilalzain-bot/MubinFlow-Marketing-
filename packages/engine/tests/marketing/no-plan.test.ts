import { describe, expect, it } from "vitest";
import { marketingLifecycleRow } from "../../src/marketing/common";
import fc from "fast-check";
import { MARKETING_SCREENS } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import {
  marketingLifecycleRow as rowOf,
  marketingPlanClosure,
  marketingServiceOf,
} from "../../src/marketing/common";
import { marketingCanStart } from "../../src/marketing/gates";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc, MarketingNextFacts }
  from "../../src/marketing/lifecycle";
import { MARKETING_TRIGGERED } from "../../src/marketing/triggers";
import {
  docOf, entries, facts, FULL, heldFor, PERIOD, scopeOf, take,
} from "./e4-kit";

type Id = MarketingArtifactId;
const screens = MARKETING_SCREENS as unknown as Record<string,
  { documents?: { artifact: string }[] }>;
const listed = ["strategy", "plan"].flatMap((k) =>
  (screens[k]?.documents ?? []).map((d) => d.artifact)) as Id[];
const product = (id: string) => entries.find((e) => e.id === id)
  ?.inProduct === true;
const triggered = (id: Id) => MARKETING_TRIGGERED.includes(
  rowOf(id)!.cadence as never);

describe("the documents that lead to the first plan", () => {
  const scope = scopeOf();
  const conditions = heldFor(scope);
  const closure = marketingPlanClosure({ scope, conditions });
  it("holds every listed document in scope and in the product", () => {
    for (const id of listed) {
      const here = scope.includes(marketingServiceOf(id) as never)
        && product(id);
      expect(closure.has(id), id).toBe(here);
    }
  });
  it("holds what they need, through needs and held conditions", () => {
    for (const id of closure) {
      const row = rowOf(id)!;
      for (const n of row.needs) {
        const usable = scope.includes(marketingServiceOf(n.artifact) as never)
          && product(n.artifact);
        expect(closure.has(n.artifact), `${id} needs ${n.artifact}`)
          .toBe(usable);
      }
      for (const w of row.needsWhen ?? []) {
        if (conditions.includes(w.whenId!) && product(w.artifact)
          && scope.includes(marketingServiceOf(w.artifact) as never)) {
          expect(closure.has(w.artifact)).toBe(true);
        }
      }
    }
  });
  it("is closed: nothing in it needs a document outside it", () => {
    for (const id of closure) {
      for (const n of rowOf(id)!.needs) {
        const gate = scope.includes(marketingServiceOf(n.artifact) as never);
        if (gate) expect(closure.has(n.artifact)).toBe(true);
      }
    }
  });
  it("does not hold a conditional need whose condition does not hold", () => {
    const none = marketingPlanClosure({ scope, conditions: [] });
    expect(none.size).toBeLessThanOrEqual(closure.size);
    expect([...none].every((id) => closure.has(id))).toBe(true);
  });
  it("leaves out documents that do not lead to a plan", () => {
    expect(closure.has("client-report" as Id)).toBe(false);
    expect(closure.size).toBeLessThan(entries.length);
  });
  it("names the closure for the report", () => {
    console.log("CLOSURE", [...closure].sort().join(", "));
    expect(closure.size).toBeGreaterThan(listed.length);
  });
});

describe("with no plan, only the closure starts", () => {
  const f = (over: Partial<MarketingNextFacts> = {}) => facts({ level: 0,
    hold: "no-plan", conditions: heldFor(FULL), ...over });
  const closure = marketingPlanClosure({ scope: FULL,
    conditions: heldFor(FULL) });
  it("starts the first document, and only closure documents", () => {
    const r = marketingNextSteps([], f());
    const starts = r.ok ? r.steps.filter((s) => s.kind === "start") : [];
    expect(starts.length).toBeGreaterThan(0);
    for (const s of starts) expect(closure.has(s.artifact)).toBe(true);
  });
  it("paused, or with no reason, starts nothing", () => {
    for (const over of [{ hold: "paused" as const }, { hold: undefined }]) {
      const r = marketingNextSteps([], f(over as never));
      expect(r.ok && r.steps).toEqual([]);
    }
  });
  it("a trigger for a document outside the closure starts nothing", () => {
    const out = entries.find((e) => e.inProduct && triggered(e.id)
      && !closure.has(e.id) && FULL.includes(marketingServiceOf(e.id) as never)
      && rowOf(e.id)!.needs.length === 0)?.id;
    expect(out).toBeDefined();
    const r = marketingNextSteps([], f({ triggers: [{ artifact: out!,
      key: "k", period: PERIOD, from: { event: "client-request" } }] }));
    expect(r.ok && r.steps.some((s) => s.artifact === out)).toBe(false);
  });
  it("property: every start with no plan is in the closure", () => {
    const docs = fc.array(fc.record({ artifact: fc.constantFrom(
      ...entries.map((e) => e.id)), version: fc.constant(1),
    status: fc.constantFrom("draft", "signed-off", "released"),
    clientApproved: fc.boolean(), period: fc.constant(PERIOD) }),
    { maxLength: 25 }) as fc.Arbitrary<MarketingHaveDoc[]>;
    fc.assert(fc.property(docs, (have) => {
      const r = marketingNextSteps(have, f());
      for (const s of r.ok ? r.steps.filter((x) => x.kind === "start") : []) {
        expect(closure.has(s.artifact)).toBe(true);
      }
    }), { numRuns: 400 });
  }, 120_000);
});

describe("a brief alone leads to an approved plan", () => {
  it("is walked there with every step taken", () => {
    const conditions = heldFor(FULL);
    const base = facts({ level: 0, hold: "no-plan", conditions });
    const closure = marketingPlanClosure({ scope: FULL, conditions });
    const triggers: NonNullable<MarketingNextFacts["triggers"]> = [];
    const asked = new Set<string>();
    let have: MarketingHaveDoc[] = [docOf("client-brief",
      { status: "signed-off", clientApproved: true })];
    for (let i = 0; i < 900; i += 1) {
      const r = marketingNextSteps(have, { ...base, triggers });
      if (!r.ok) throw new Error(r.message);
      const step = r.steps[0];
      if (step) { have = take(have, step); continue; }
      const more = [...closure].filter((id) => triggered(id)
        && !asked.has(id));
      if (more.length === 0) break;
      for (const id of more) {
        asked.add(id);
        triggers.push({ artifact: id, key: "k1", period: PERIOD,
          from: { event: "client-request" } });
      }
    }
    for (const id of listed.filter((x) => closure.has(x))) {
      const d = have.find((x) => x.artifact === id);
      // our own plans and the brief are never released
      expect(d?.status, id).toBe(marketingLifecycleRow(id)?.release
        ? "released" : "signed-off");
    }
  }, 120_000);
});

describe("a triggered need is matched by key", () => {
  const pair = entries.flatMap((e) => (rowOf(e.id)?.needs ?? []).map((n) =>
    ({ id: e.id as Id, n }))).find(({ id, n }) => triggered(id)
    && rowOf(id)!.cadence === rowOf(n.artifact)!.cadence
    && product(id) && FULL.includes(marketingServiceOf(id) as never)
    && FULL.includes(marketingServiceOf(n.artifact) as never))!;
  const others = (key: string) => rowOf(pair.id)!.needs.map((x) =>
    docOf(x.artifact, { status: "released", version: 9, clientApproved: true,
      ...(rowOf(x.artifact)!.cadence === rowOf(pair.id)!.cadence
        ? { key } : {}) }));
  const can = (docs: MarketingHaveDoc[], key: string) => marketingCanStart(
    pair.id, docs, { scope: FULL, period: PERIOD, conditions: [], key });
  it("there is such a pair", () => expect(pair).toBeDefined());
  it("campaign B does not start on campaign A's version", () => {
    expect(can(others("A"), "A").ok).toBe(true);
    expect(can(others("A"), "B").ok).toBe(false);
    expect(can(others("A"), "B").missing.map((m) => m.artifact))
      .toContain(pair.n.artifact);
  });
  it("with no key given, any version in the period still meets it", () => {
    expect(marketingCanStart(pair.id, others("A"), { scope: FULL,
      period: PERIOD, conditions: [] }).ok).toBe(true);
  });
});

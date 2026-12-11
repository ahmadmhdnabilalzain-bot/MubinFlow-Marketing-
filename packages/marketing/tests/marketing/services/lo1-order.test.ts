import { describe, expect, it } from "vitest";
import {
  MARKETING_LIFECYCLE, MARKETING_ORDER,
} from "@payroll/contract";
import {
  marketingAssessmentSold, marketingByDependency,
  marketingDropUnsoldSteps, marketingWaiveUnsold,
} from "../../../src/marketing/services/orchestrator-order";

type Row = { needs: { artifact: string }[];
  needsWhen?: { artifact: string }[] };
const LC = MARKETING_LIFECYCLE as unknown as Record<string, Row>;
const ALL = Object.values(MARKETING_ORDER).flat() as string[];
const needsOf = (a: string) => [...(LC[a]?.needs ?? []),
  ...(LC[a]?.needsWhen ?? [])].map((n) => n.artifact);

describe("LO1: the order follows the needs", () => {
  it("the declared order alone puts a step before what it needs", () => {
    const at = (a: string) => ALL.indexOf(a);
    const bad = ALL.filter((a) => needsOf(a).some((n) => at(n) > at(a)));
    expect(bad.length).toBeGreaterThan(0);
  });
  it("no step comes before an artifact it needs", () => {
    const steps = ALL.map((artifact) => ({ artifact }));
    const out = marketingByDependency(steps).map((s) => s.artifact);
    for (const a of out) {
      for (const n of needsOf(a)) {
        if (out.includes(n)) {
          expect(out.indexOf(n), `${a} needs ${n}`)
            .toBeLessThan(out.indexOf(a));
        }
      }
    }
  });
  it("keeps the declared order among steps with no need between them",
    () => {
      const steps = ["assessment-copy", "assessment-social"]
        .map((artifact) => ({ artifact }));
      expect(marketingByDependency(steps).map((s) => s.artifact))
        .toEqual(["assessment-copy", "assessment-social"]);
    });
});

describe("LO1: assessments follow the services sold", () => {
  const always = ["always"] as never[];
  it("a service not in scope has no assessment", () => {
    expect(marketingAssessmentSold("assessment-paid", always)).toBe(false);
    expect(marketingAssessmentSold("assessment-social", always)).toBe(false);
    expect(marketingAssessmentSold("assessment-social",
      ["always", "organic-social"] as never[])).toBe(true);
  });
  it("copy, design and Arabic follow any service that makes content",
    () => {
      expect(marketingAssessmentSold("assessment-copy", always))
        .toBe(false);
      expect(marketingAssessmentSold("assessment-copy",
        ["always", "paid"] as never[])).toBe(true);
    });
  it("an artifact that is no assessment is never dropped", () => {
    expect(marketingAssessmentSold("client-brief", always)).toBe(true);
  });
  it("drops the steps of unsold assessments, keeps the rest", () => {
    const steps = [{ artifact: "assessment-paid" },
      { artifact: "assessment-social" }, { artifact: "client-brief" }];
    expect(marketingDropUnsoldSteps(steps,
      ["always", "organic-social"] as never[]).map((s) => s.artifact))
      .toEqual(["assessment-social", "client-brief"]);
  });
  it("waives an unsold assessment so a plan does not wait on it", () => {
    const have = marketingWaiveUnsold([],
      ["always", "organic-social"] as never[]);
    const waived = have.map((h) => h.artifact);
    expect(waived).toContain("assessment-paid");
    expect(waived).not.toContain("assessment-social");
    expect(have.every((h) => h.status === "signed-off")).toBe(true);
  });
  it("never waives an assessment that is on file", () => {
    const real = { artifact: "assessment-paid", version: 1,
      status: "draft" } as never;
    const have = marketingWaiveUnsold([real], ["always"] as never[]);
    expect(have.filter((h) => h.artifact === "assessment-paid"))
      .toHaveLength(1);
  });
});

describe("LO1: until the scope is known", () => {
  it("every assessment stands as sold when no scope is known", () => {
    expect(marketingAssessmentSold("assessment-website", null)).toBe(true);
    expect(marketingWaiveUnsold([], null)).toEqual([]);
  });
});

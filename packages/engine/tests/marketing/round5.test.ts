import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ARTIFACTS,
  MARKETING_SERVICES,
  MarketingStatus,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import {
  marketingIsPaidArtifact,
  marketingServiceOf,
} from "../../src/marketing/common";
import { marketingCanBoost, marketingScope } from "../../src/marketing/scope";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc } from "../../src/marketing/lifecycle";
import { docOf, facts, FULL, scopeInput } from "./e4-kit";

const services = MARKETING_SERVICES as unknown as readonly {
  id: string; partOf?: string; artifacts: string[] }[];
const paidIds = services.filter((s) => s.partOf === "paid"
  || s.id === "paid").map((s) => s.id);
const paidDocs = MARKETING_ARTIFACTS.filter((a) => a.inProduct
  && paidIds.includes(marketingServiceOf(a.id) as string)).map((a) => a.id);
const run = (paidAdvertising?: string) => {
  const input: Record<string, unknown> = { ...scopeInput() };
  if (paidAdvertising === undefined) delete input.paidAdvertising;
  else input.paidAdvertising = paidAdvertising;
  const r = marketingScope(input as never);
  if (!r.ok) throw new Error(r.message);
  return r.scope;
};
const why = (s: ReturnType<typeof run>, id: string) =>
  s.out.find((o) => o.service === id)?.reason;

describe("the sector's verdict on advertising, in the scope", () => {
  it("allowed: the client's boosting budget and platforms count", () => {
    const s = run("allowed");
    for (const id of ["paid", "paid-social", "paid-search"]) {
      expect(s.inScope).toContain(id);
    }
  });
  it("prohibited: every paid part is out, whatever budget and platforms",
    () => {
      const s = run("prohibited");
      for (const id of ["paid", "paid-social", "paid-search"]) {
        expect(s.inScope).not.toContain(id);
        expect(why(s, id)).toBe(
          "advertising is prohibited for this client's sector");
      }
    });
  it("unknown, or missing: paid parts wait for a verdict", () => {
    for (const v of ["unknown", undefined]) {
      const s = run(v);
      for (const id of ["paid-social", "paid-search"]) {
        expect(s.inScope).not.toContain(id);
        expect(why(s, id)).toBe("the client's sector is not yet known");
      }
      expect(s.inScope).not.toContain("paid");
    }
  });
  it("organic services are untouched by any verdict", () => {
    for (const v of ["allowed", "prohibited", "unknown", undefined]) {
      const s = run(v);
      expect(s.inScope).toContain("organic-social");
      expect(s.inScope).toContain("always");
    }
  });
  /** The launch switch (4ri): services the product offers add to scope. */
const OFFERED = (id: string) => MARKETING_SERVICES.some((x) =>
  x.id === id && x.available);
  it("search keywords follow paid search, so they leave with it", () => {
    expect(run("allowed").inScope).toContain("search-keywords");
    // once search optimisation is offered, it keeps them in scope
    if (!OFFERED("search-optimisation")) {
      expect(run("prohibited").inScope).not.toContain("search-keywords");
    }
  });
  it("refuses a verdict that is not one", () => {
    expect(marketingScope({ ...scopeInput(), paidAdvertising: "maybe" } as
      never)).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("a boost and the sector's verdict", () => {
  const on = ["meta-ads", "instagram"];
  it("allowed boosts as before", () => {
    expect(marketingCanBoost(on, "meta-ads", "instagram", "allowed"))
      .toEqual({ ok: true });
  });
  it("prohibited has its own code", () => {
    expect(marketingCanBoost(on, "meta-ads", "instagram", "prohibited"))
      .toMatchObject({ ok: false, code: "advertising-prohibited" });
  });
  it("unknown, or missing, waits for a verdict", () => {
    expect(marketingCanBoost(on, "meta-ads", "instagram", "unknown"))
      .toMatchObject({ ok: false, code: "sector-not-known" });
    expect(marketingCanBoost(on, "meta-ads", "instagram"))
      .toMatchObject({ ok: false, code: "sector-not-known" });
  });
});

describe("a paid document in flight when the verdict turns prohibited", () => {
  const campaign = "campaign-build" as MarketingArtifactId;
  const ask = (status: string, paidAdvertising: string,
    over: Partial<MarketingHaveDoc> = {}) => marketingNextSteps(
    [docOf(campaign, { status: status as never, ...over })],
    facts({ paidAdvertising } as never));
  it("is a paid document", () => {
    expect(marketingIsPaidArtifact(campaign)).toBe(true);
    expect(marketingIsPaidArtifact("client-brief" as never)).toBe(false);
  });
  it.each(["draft", "in-review", "signed-off"])(
    "%s: no step, and it is blocked as out of scope", (status) => {
      const r = ask(status, "prohibited");
      expect(r.ok && r.steps.filter((s) => s.artifact === campaign))
        .toEqual([]);
      expect(r.ok && r.blocked).toMatchObject([{ artifact: campaign,
        why: expect.stringMatching(/out of scope.*prohibited/) }]);
    });
  it("unknown says the sector is not yet known", () => {
    const r = ask("signed-off", "unknown");
    expect(r.ok && r.blocked[0]?.why).toMatch(/not yet known/);
  });
  it("allowed leaves it moving", () => {
    const r = ask("draft", "allowed");
    expect(r.ok && r.steps.some((s) => s.artifact === campaign)).toBe(true);
  });
  it("a missing verdict is unknown", () => {
    const f: Record<string, unknown> = { ...facts() };
    delete f.paidAdvertising;
    const r = marketingNextSteps([docOf(campaign)], f as never);
    expect(r.ok && r.steps.some((s) => s.artifact === campaign)).toBe(false);
  });
});

describe("property: no step for a paid document without a verdict", () => {
  const docArb = fc.record({
    artifact: fc.constantFrom(...paidDocs, "client-brief" as never),
    version: fc.integer({ min: 1, max: 2 }),
    status: fc.constantFrom(...MarketingStatus.options),
    clientApproved: fc.boolean(),
  }) as fc.Arbitrary<MarketingHaveDoc>;
  it("holds for any documents, scope, level and triggers", () => {
    fc.assert(fc.property(fc.array(docArb, { maxLength: 12 }),
      fc.constantFrom("prohibited", "unknown", undefined),
      fc.constantFrom(0, 1, 2), (have, verdict, level) => {
        const triggers = paidDocs.map((a) => ({ artifact: a, key: "k",
          period: "2026-12-01-31d", from: { event: "client-request" } }));
        const f: Record<string, unknown> = { ...facts({ scope: FULL, level,
          hold: "no-plan", triggers: triggers as never }) };
        if (verdict) f.paidAdvertising = verdict;
        else delete f.paidAdvertising;
        const r = marketingNextSteps(have, f as never);
        expect(r.ok).toBe(true);
        const steps = r.ok ? r.steps : [];
        expect(steps.some((s) => marketingIsPaidArtifact(s.artifact)))
          .toBe(false);
      }), { numRuns: 400 });
  }, 120_000);
});

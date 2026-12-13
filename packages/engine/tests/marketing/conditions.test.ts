import { marketingClientFacts } from "../../src/marketing/conditions";
import { describe, expect, it } from "vitest";
import {
  MARKETING_LIFECYCLE,
  MarketingServiceId,
} from "@payroll/contract";
import {
  MARKETING_CONDITIONS,
  marketingConditions,
} from "../../src/marketing/conditions";
import type { MarketingNeed } from "../../src/marketing/common";

const needs = (Object.values(MARKETING_LIFECYCLE) as unknown as
  { needsWhen?: MarketingNeed[] }[]).flatMap((r) => r.needsWhen ?? []);
const held = (i: Partial<Parameters<typeof marketingConditions>[0]>) => {
  const r = marketingConditions({ inScope: [], planIds: [], declared: [],
    ...i });
  if (!r.ok) throw new Error(r.message);
  return r.held;
};

describe("the lifecycle data's conditions are all understood", () => {
  it("every conditional need has an id and a rule", () => {
    expect(needs.length).toBeGreaterThan(0);
    for (const n of needs) {
      expect(typeof n.whenId, n.artifact).toBe("string");
      expect(n.holdsWhen, n.whenId).toBeDefined();
    }
  });
  it("every rule is `plan`, `agent`, `client` or real services", () => {
    for (const n of needs) {
      const rule = n.holdsWhen!;
      if (typeof rule === "string") {
        expect(["plan", "agent", "client"], n.whenId).toContain(rule);
      } else {
        expect(rule.length, n.whenId).toBeGreaterThan(0);
        for (const s of rule) {
          expect(MarketingServiceId.safeParse(s).success, s).toBe(true);
        }
      }
    }
  });
  it("one id never has two rules", () => {
    for (const n of needs) {
      expect(JSON.stringify(MARKETING_CONDITIONS.get(n.whenId!)))
        .toBe(JSON.stringify(n.holdsWhen));
    }
  });
});

describe("marketingConditions", () => {
  const byRule = (want: (r: unknown) => boolean) => [...MARKETING_CONDITIONS]
    .filter(([, r]) => want(r)).map(([id]) => id);
  const scoped = byRule((r) => Array.isArray(r));
  const planned = byRule((r) => r === "plan");
  const declared = byRule((r) => r === "agent");
  it("holds nothing from nothing", () => {
    expect(held({})).toEqual([]);
  });
  it("a service-bound id holds when one of its services is in scope", () => {
    for (const id of scoped) {
      const rule = MARKETING_CONDITIONS.get(id) as string[];
      expect(held({ inScope: [rule[0] as never] })).toContain(id);
      expect(held({ inScope: ["always"] })).not.toContain(id);
    }
  });
  it("a plan id holds only when the plan's ids say so", () => {
    for (const id of planned) {
      expect(held({ planIds: [id] })).toContain(id);
      expect(held({ declared: [id] })).not.toContain(id);
    }
  });
  it("an agent id holds only on the agent's declaration", () => {
    for (const id of declared) {
      expect(held({ declared: [id] })).toContain(id);
      expect(held({ planIds: [id] })).not.toContain(id);
    }
  });
  it("an agent cannot declare a condition the scope or plan decides", () => {
    const own = [...scoped, ...planned];
    expect(held({ declared: own })).toEqual([]);
  });
  it("ignores an id that is not in the data, and sorts what holds", () => {
    const all = held({ inScope: [...MarketingServiceId.options],
      planIds: [...planned, "made-up"], declared: [...declared, "x"],
      clientFacts: ["client-writes-arabic", "came-by-proposal",
        "made-up"] });
    const routeOnly = [...MARKETING_CONDITIONS].filter(([, r]) =>
      Array.isArray(r) && r.every((x) => ["logo-identity", "standalone"]
        .includes(x))).map(([id]) => id);
    expect(routeOnly).toContain("logo-sold-alone");
    expect(all).toEqual([...MARKETING_CONDITIONS.keys()]
      .filter((id) => !routeOnly.includes(id)).sort());
  });
  it("a sold route's condition holds for that route alone", () => {
    expect(held({ inScope: ["always", "logo-identity"] }))
      .toContain("logo-sold-alone");
    expect(held({ inScope: ["always", "organic-social", "logo-identity"] }))
      .not.toContain("logo-sold-alone");
  });
  it("refuses an input that is not valid", () => {
    for (const bad of [null, {}, { inScope: ["nowhere"], planIds: [],
      declared: [] }]) {
      expect(marketingConditions(bad as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
  });
  it("reads how the client came as a client fact", () => {
    expect(marketingClientFacts({ cameBy: "proposal" }))
      .toEqual(["came-by-proposal"]);
    expect(marketingClientFacts({ cameBy: "self-serve",
      considerArabic: true })).toEqual(["client-writes-arabic"]);
  });
  it("takes Arabic from its two grounds and from no language", () => {
    expect(marketingClientFacts({ languages: ["en", "ar"] } as never))
      .toEqual([]);
    expect(marketingClientFacts({ observedArabic: { posts: 3,
      ofPosts: 20 } })).toEqual(["client-writes-arabic"]);
  });
});

import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_KIND_NEEDS,
  MARKETING_SERVICES,
  MarketingContentKind,
  MarketingScope,
  marketingKindsWithoutCatalogue,
} from "@payroll/contract";
import {
  MARKETING_NOT_BOUGHT, marketingCanBoost, marketingScope,
} from "../../src/marketing/scope";
import { scopeInput, CLIENT } from "./e4-kit";

const run = (over = {}) => {
  const r = marketingScope(scopeInput(over));
  if (!r.ok) throw new Error(r.message);
  return r.scope;
};
const services = MARKETING_SERVICES as unknown as readonly {
  id: string; available: boolean; partOf?: string;
  inScopeWhenAny?: string[]; artifacts: string[] }[];
const reason = (s: ReturnType<typeof run>, id: string) =>
  s.out.find((o) => o.service === id)?.reason;

describe("marketingScope", () => {
  it("puts the services of a full client in, and says why not the rest", () => {
    const s = run();
    for (const id of ["always", "organic-social", "paid", "paid-social",
      "paid-search", "search-keywords"]) expect(s.inScope).toContain(id);
    expect(s.out.length + s.inScope.length).toBe(services.length);
    for (const o of s.out) expect(o.reason.length).toBeGreaterThan(0);
    expect(MarketingScope.safeParse(s).success).toBe(true);
  });
  it("always has `always`, even with nothing else", () => {
    const s = run({ ticked: [], connections: [], capabilities: [],
      budgets: { contentCreating: "0.00", boostingAndOthers: "0.00" } });
    expect(s.inScope).toEqual(["always"]);
  });
  it("never has an unavailable or agency-only service", () => {
    const s = run();
    for (const x of services.filter((v) => !v.available)) {
      expect(s.inScope).not.toContain(x.id);
      expect(reason(s, x.id)).toBeDefined();
    }
    expect(reason(s, "agency-only")).toMatch(/agency/);
  });
  it("organic social needs content money and a platform that carries it",
    () => {
      expect(run().inScope).toContain("organic-social");
      const noMoney = run({ budgets: { contentCreating: "0.00",
        boostingAndOthers: "500.00" } });
      expect(reason(noMoney, "organic-social")).toMatch(/budget/);
      expect(run({ ticked: ["meta-ads", "google-ads"] }).inScope)
        .not.toContain("organic-social");
      expect(run({ connections: [] }).inScope)
        .not.toContain("organic-social");
      expect(run({ capabilities: [{ platform: "instagram",
        contentKind: "image", offered: false }] }).inScope)
        .not.toContain("organic-social");
    });
  it("the ticked kinds must be ones a linked platform can carry", () => {
    const boxes = (kinds: string[]) => ({ client: CLIENT, mode: "boxes",
      kinds }) as never;
    expect(run({ choice: boxes(["image"]) }).inScope)
      .toContain("organic-social");
    expect(run({ choice: boxes(["article"]) }).inScope)
      .not.toContain("organic-social");
  });
  it("a paid part needs boosting money and a linked platform of its kind",
    () => {
      const none = { contentCreating: "1000.00", boostingAndOthers: "0.00" };
      const s = run({ budgets: none });
      expect(s.inScope).not.toContain("paid-social");
      expect(reason(s, "paid-social")).toMatch(/boosting/);
      const social = run({ connections: scopeInput().connections
        .filter((c) => c.platform !== "google-ads") });
      expect(social.inScope).toContain("paid-social");
      expect(social.inScope).not.toContain("paid-search");
      expect(reason(social, "paid-search")).toMatch(/platform/);
    });
  it("Google Ads alone puts paid search in scope", () => {
    const s = run({ ticked: ["google-ads"], connections: [{
      platform: "google-ads", state: "linked" }] });
    expect(s.inScope).toContain("paid-search");
    expect(s.inScope).not.toContain("paid-social");
  });
  it("Meta Ads alone puts paid social in scope", () => {
    const s = run({ ticked: ["meta-ads"], connections: [{
      platform: "meta-ads", state: "linked" }] });
    expect(s.inScope).toContain("paid-social");
    expect(s.inScope).not.toContain("paid-search");
  });
  it("a service with parts is in when a part is, out when none is", () => {
    const one = run({ connections: scopeInput().connections
      .filter((c) => c.platform !== "meta-ads") });
    expect(one.inScope).toContain("paid");
    const none = run({ connections: [] });
    expect(none.inScope).not.toContain("paid");
    expect(reason(none, "paid")).toMatch(/part/);
  });
  it("search keywords follow search optimisation or paid search", () => {
    expect(run().inScope).toContain("search-keywords");
    const s = run({ connections: scopeInput().connections
      .filter((c) => c.platform !== "google-ads") });
    expect(s.inScope).not.toContain("paid-search");
    expect(s.inScope).toContain("search-optimisation");
    expect(s.inScope).toContain("search-keywords");
  });
  it("a measurement or advertising account carries no organic content",
    () => {
      const s = run({ ticked: ["google-analytics", "search-console",
        "tag-manager", "meta-ads"], connections: ["google-analytics",
        "search-console", "tag-manager", "meta-ads"].map((platform) => ({
        platform: platform as never, state: "linked" })),
      capabilities: ["google-analytics", "search-console", "tag-manager",
        "meta-ads"].map((platform) => ({ platform: platform as never,
        contentKind: "image", offered: true })) });
      expect(s.inScope).not.toContain("organic-social");
      expect(reason(s, "organic-social")).toMatch(/platform/);
    });
  it("the host cannot put a paid service in scope by saying so", () => {
    const s = marketingScope({ ...scopeInput({ ticked: [],
      connections: [] }), adServes: [{ platform: "meta-ads",
      service: "paid-social" }] } as never);
    expect(s.ok && s.scope.inScope).not.toContain("paid-social");
  });
  it("two connections for one platform are refused", () => {
    const c = scopeInput().connections;
    expect(marketingScope(scopeInput({ connections: [...c, { platform:
      "instagram", state: "revoked" }] }))).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("a platform ticked but not linked counts for nothing", () => {
    const s = run({ connections: [{ platform: "instagram",
      state: "lapsed" }, { platform: "meta-ads", state: "restricted" }] });
    expect(s.inScope).toEqual(["always"]);
  });
  it("refuses an input that is not valid", () => {
    for (const bad of [null, {}, scopeInput({ ticked: ["nowhere"] as never }),
      scopeInput({ budgets: { contentCreating: "x" } as never })]) {
      expect(marketingScope(bad as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
  });
  it("is the same answer for the same input, and always parses", () => {
    fc.assert(fc.property(fc.subarray(["instagram", "meta-ads", "google-ads",
      "tiktok"]), fc.subarray(["meta-ads", "google-ads"]),
    fc.constantFrom("0.00", "10.00"), fc.constantFrom("0.00", "10.00"),
    (ticked, linked, c, b) => {
      const input = scopeInput({ ticked: ticked as never,
        connections: linked.map((p) => ({ platform: p as never,
          state: "linked" })),
        budgets: { contentCreating: c, boostingAndOthers: b } });
      const a = marketingScope(input);
      expect(a).toEqual(marketingScope(input));
      expect(a.ok && MarketingScope.safeParse(a.scope).success).toBe(true);
    }));
  });
});

describe("marketingCanBoost", () => {
  const on = ["meta-ads", "instagram", "google-ads"];
  it("allows a boost of a post the ad platform boosts", () => {
    expect(marketingCanBoost(on, "meta-ads", "instagram", "allowed")).toEqual({
      ok: true });
  });
  it("needs the ad platform linked", () => {
    expect(marketingCanBoost(["instagram"], "meta-ads", "instagram", "allowed"))
      .toMatchObject({ ok: false, code: "ad-platform-not-linked" });
  });
  it("needs the platform the post is on linked", () => {
    expect(marketingCanBoost(["meta-ads"], "meta-ads", "instagram", "allowed"))
      .toMatchObject({ ok: false, code: "post-platform-not-linked" });
  });
  it("refuses a post the ad platform does not boost", () => {
    expect(marketingCanBoost([...on, "tiktok"], "meta-ads", "tiktok",
      "allowed"))
      .toMatchObject({ ok: false, code: "cannot-boost" });
  });
  it("refuses what is not valid", () => {
    expect(marketingCanBoost(on, "instagram", "instagram"))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(marketingCanBoost(null as never, "meta-ads", "x"))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("shoppable content needs a linked catalogue (4c)", () => {
  const all = MarketingContentKind.options;
  it("leaves shoppable out while no catalogue is linked", () => {
    expect(marketingKindsWithoutCatalogue(all, false))
      .toEqual(["shoppable"]);
    expect(marketingKindsWithoutCatalogue(["image", "story"], false))
      .toEqual([]);
  });
  it("lets shoppable in once a catalogue is linked", () => {
    expect(marketingKindsWithoutCatalogue(all, true)).toEqual([]);
  });
  it("names only real kinds in the needs table", () => {
    for (const k of Object.keys(MARKETING_KIND_NEEDS)) {
      expect(all as readonly string[]).toContain(k);
    }
  });
});

describe("4c: the scope uses the catalogue rule", () => {
  const shop = { client: CLIENT, mode: "boxes", kinds: ["shoppable"] } as never;
  const caps = [{ platform: "instagram", contentKind: "shoppable",
    offered: true }];
  it("4c: a shoppable-only choice is out until a catalogue is linked", () => {
    const base = { choice: shop, capabilities: caps };
    const out = run(base);
    expect(out.inScope).not.toContain("organic-social");
    expect(reason(out, "organic-social")).toMatch(/catalogue/);
    expect(run({ ...base, catalogueLinked: true }).inScope)
      .toContain("organic-social");
  });
  it("4c: other ticked kinds are unaffected by the missing catalogue", () => {
    const choice = { client: CLIENT, mode: "boxes",
      kinds: ["image", "shoppable"] } as never;
    expect(run({ choice }).inScope).toContain("organic-social");
  });
});

describe("4ri: a service on offer is in scope only when bought", () => {
  it("search optimisation and logo identity need a purchase", () => {
    const none = run({ purchased: [] });
    for (const id of ["search-optimisation", "logo-identity"]) {
      expect(none.inScope).not.toContain(id);
      expect(reason(none, id)).toBe(MARKETING_NOT_BOUGHT);
    }
    const bought = run({ purchased: ["search-optimisation",
      "logo-identity"] });
    expect(bought.inScope).toEqual(expect.arrayContaining([
      "search-optimisation", "logo-identity"]));
  });
});

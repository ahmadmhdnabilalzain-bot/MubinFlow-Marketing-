import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingSpendCheck } from "../../src/marketing/spend";
import type { MarketingSpendInput } from "../../src/marketing/spend";
import { uid } from "./outward-kit";

type Act = MarketingSpendInput["actions"][number];
const C1 = uid(501);
const C2 = uid(502);
const camp = (id: string, total: string, platform = "meta-ads",
  totalEnforced = true) => ({ id, total, totalEnforced, platform });
const act = (n: number, type: string, amount: string, state = "stored",
  over: object = {}): Act => ({ id: uid(n), amount, state,
  payload: { type, ref: uid(900 + n), hash: "a".repeat(64) },
  platform: "meta-ads", ...over }) as never;
const onCamp = (id: string) => ({ item: { type: "campaign", id } });
const committed = (campaigns: object[], actions: Act[], budget = "9000.00") =>
  marketingSpendCheck({ amount: "0.00", budget, campaigns: campaigns as never,
    actions });
const sum = (r: ReturnType<typeof committed>) =>
  r.ok ? r.committed : `refused ${r.remaining}`;

describe("1. an open action counts only the money it adds", () => {
  const base = [camp(C1, "400.00")];
  it.each(["activate", "pause", "update-campaign"])(
    "%s on an enforced campaign adds nothing", (type) => {
      for (const state of ["stored", "held", "leased", "awaiting-holder"]) {
        expect(sum(committed(base, [act(1, type, "400.00", state,
          onCamp(C1))]))).toBe("400.00");
      }
    });
  it("a raise counts the difference to the enforced total", () => {
    const raise = act(1, "raise-campaign-total", "600.00", "stored",
      { ...onCamp(C1), newTotal: "600.00" });
    expect(sum(committed(base, [raise]))).toBe("600.00");
  });
  it("a raise to less or to the same counts nothing, never negative", () => {
    for (const newTotal of ["400.00", "100.00", "0.00"]) {
      const raise = act(1, "raise-campaign-total", "5.00", "stored",
        { ...onCamp(C1), newTotal });
      expect(sum(committed(base, [raise]))).toBe("400.00");
    }
  });
  it("a raise with no new total is counted at its amount (stricter)", () => {
    const raise = act(1, "raise-campaign-total", "150.00", "stored",
      onCamp(C1));
    expect(sum(committed(base, [raise]))).toBe("550.00");
  });
  it("an open action that creates a campaign counts its amount", () => {
    expect(sum(committed([], [act(1, "campaign", "300.00")]))).toBe("300.00");
  });
  it("an open boost counts its amount", () => {
    expect(sum(committed(base, [act(1, "boost", "25.00")]))).toBe("425.00");
  });
  it("on a campaign not enforced or unknown it is counted at its amount",
    () => {
      expect(sum(committed([camp(C1, "400.00", "meta-ads", false)],
        [act(1, "activate", "70.00", "stored", onCamp(C1))])))
        .toBe("70.00");
      expect(sum(committed([], [act(1, "pause", "70.00", "stored",
        onCamp(C2))]))).toBe("70.00");
    });
});

describe("2. a done creating action", () => {
  const done = (over: object = {}, amount = "400.00") => act(1, "campaign",
    amount, "done", over);
  it("naming its campaign counts nothing by itself", () => {
    expect(sum(committed([camp(C1, "400.00")], [done(onCamp(C1))])))
      .toBe("400.00");
  });
  it("with no reference, the same amount and platform count once", () => {
    expect(sum(committed([camp(C1, "400.00")], [done()]))).toBe("400.00");
  });
  it("two such actions pair with two campaigns, one each", () => {
    const r = committed([camp(C1, "400.00"), camp(C2, "400.00")],
      [done(), act(2, "campaign", "400.00", "done")]);
    expect(sum(r)).toBe("800.00");
  });
  it("one campaign cannot absorb two actions: the second counts", () => {
    const r = committed([camp(C1, "400.00")],
      [done(), act(2, "campaign", "400.00", "done")]);
    expect(sum(r)).toBe("800.00");
  });
  it("another platform or another amount is counted (stricter)", () => {
    expect(sum(committed([camp(C1, "400.00", "tiktok-ads")], [done()])))
      .toBe("800.00");
    expect(sum(committed([camp(C1, "400.00")], [done({}, "100.00")])))
      .toBe("500.00");
  });
  it("a campaign not enforced does not absorb it", () => {
    expect(sum(committed([camp(C1, "400.00", "meta-ads", false)], [done()])))
      .toBe("400.00");
  });
});

describe("3. cancelled and held", () => {
  it("a cancelled action counts nothing, a held one counts", () => {
    expect(sum(committed([], [act(1, "boost", "50.00", "cancelled")])))
      .toBe("0.00");
    expect(sum(committed([], [act(1, "boost", "50.00", "held")])))
      .toBe("50.00");
    expect(sum(committed([], [act(1, "boost", "50.00", "refused"),
      act(2, "boost", "50.00", "failed")]))).toBe("0.00");
  });
});

describe("4. however a budget is spent, no dirham twice", () => {
  const types = ["campaign", "activate", "pause", "update-campaign",
    "raise-campaign-total", "boost"];
  const states = ["stored", "held", "leased", "awaiting-holder", "done",
    "failed", "refused", "cancelled"];
  const money = fc.integer({ min: 0, max: 90_000 }).map((n) =>
    `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`);
  const enforced = fc.array(fc.record({ n: fc.constantFrom(C1, C2),
    total: money }), { maxLength: 2 });
  const one = fc.record({ type: fc.constantFrom(...types),
    state: fc.constantFrom(...states), amount: money, newTotal: money,
    target: fc.constantFrom(C1, C2, null), id: fc.nat(40) });
  const build = (a: ReturnType<typeof one["generate"]> extends never ? never
    : { type: string; state: string; amount: string; newTotal: string;
      target: string | null; id: number }) => act(1000 + a.id, a.type,
    a.amount, a.state, { ...(a.target ? onCamp(a.target) : {}),
      ...(a.type === "raise-campaign-total" ? { newTotal: a.newTotal }
        : {}) });
  const run = (cs: { n: string; total: string }[], acts: Act[]) => {
    const seen = new Set<string>();
    const campaigns = cs.filter((c) => !seen.has(c.n) && seen.add(c.n))
      .map((c) => camp(c.n, c.total));
    const dedup = acts.filter((a, i) => acts.findIndex((b) => b.id === a.id)
      === i);
    return { campaigns, actions: dedup, r: committed(campaigns, dedup,
      "99999999.00") };
  };
  const fils = (m: string) => Number(m.replace(".", ""));

  it("activate, pause and update never add to the committed money", () => {
    fc.assert(fc.property(enforced, fc.array(one, { maxLength: 8 }),
      fc.array(one, { maxLength: 6 }), (cs, base, extra) => {
        const quiet = extra.filter((e) => ["activate", "pause",
          "update-campaign"].includes(e.type) && e.target !== null)
          .map((e) => ({ ...e, id: e.id + 100 }));
        const a = run(cs, base.map(build));
        const b = run(cs, [...base.map(build), ...quiet.map(build)]);
        const enf = new Set(a.campaigns.map((c) => c.id));
        const onEnforced = quiet.filter((q) => enf.has(q.target!));
        const only = run(cs, [...base.map(build), ...onEnforced.map(build)]);
        expect(only.r.ok && a.r.ok && only.r.committed).toBe(
          a.r.ok ? a.r.committed : false);
        void b;
      }), { numRuns: 800 });
  });
  it("never below the enforced totals plus the open boosts", () => {
    fc.assert(fc.property(enforced, fc.array(one, { maxLength: 10 }),
      (cs, acts) => {
        const { campaigns, actions, r } = run(cs, acts.map(build));
        if (!r.ok) return;
        const floor = campaigns.reduce((n, c) => n + fils(c.total), 0)
          + actions.filter((a) => (a as { payload: { type: string } })
            .payload.type === "boost" && ["stored", "held", "leased",
            "awaiting-holder"].includes(a.state))
            .reduce((n, a) => n + fils(a.amount!), 0);
        expect(fils(r.committed)).toBeGreaterThanOrEqual(floor);
      }), { numRuns: 800 });
  });
  it("never above the totals plus every amount that can count once", () => {
    fc.assert(fc.property(enforced, fc.array(one, { maxLength: 10 }),
      (cs, acts) => {
        const { campaigns, actions, r } = run(cs, acts.map(build));
        if (!r.ok) return;
        const ceiling = campaigns.reduce((n, c) => n + fils(c.total), 0)
          + actions.filter((a) => ["stored", "held", "leased",
            "awaiting-holder", "done"].includes(a.state))
            .reduce((n, a) => n
            + Math.max(fils(a.amount!), a.state === "done" ? 0
              : fils((a as { newTotal?: string }).newTotal ?? "0.00")), 0);
        expect(fils(r.committed)).toBeLessThanOrEqual(ceiling);
      }), { numRuns: 800 });
  });
});

import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingSpendCheck } from "../../src/marketing/spend";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import { marketingDue } from "../../src/marketing/due";
import {
  action, classBy, release, request, uid, usage, record,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const C = uid(701);
const paid = () => classBy((c) => c.kind === "paid" && c.level1 === "person"
  && c.level2 === "standing" && c.standing === "released-paid-plan");
const camp = (total: string) => ({ id: C, total, totalEnforced: true,
  platform: "instagram" });
type Case = { type: string; amount: string; newTotal?: string;
  onCampaign?: boolean };
const own = (k: Case, c: Class) => action(c, { id: uid(1),
  amount: k.amount, payload: { type: k.type, ref: uid(2),
    hash: "a".repeat(64) },
  ...(k.onCampaign === false ? {} : { item: { type: "campaign", id: C } }) });
/** The facts hold the judged action too, open, with its new total. */
const facts = (k: Case, c: Class, budget: string, total: string | null) => ({
  budget, campaigns: total === null ? [] : [camp(total)],
  actions: [{ ...own(k, c), ...(k.newTotal ? { newTotal: k.newTotal }
    : {}) }] });

const viaCarry = (k: Case, budget: string, total: string | null) => {
  const c = paid();
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic: _r, amount: _m, ...rest } = request(c, { level: 1 });
  const r = marketingMayCarryOut({ action: own(k, c), flags: [],
    releases: [release()], facts: { ...rest,
      spend: facts(k, c, budget, total) } as never });
  return r.ok ? "ok" : r.code;
};
const viaStanding = (k: Case, budget: string, total: string | null) => {
  const c = paid();
  const rec = record(c, { limits: { budgetCap: "9000.00" }, states: {
    ...record(c).states, campaigns: `slot-1, ${C}` } });
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic: _r, amount: _m, ...rest } = request(c, { level: 2,
    record: rec });
  const r = marketingMayCarryOut({ action: own(k, c), flags: [],
    releases: [], facts: { ...rest, usage: usage(rec),
      spend: facts(k, c, budget, total) } as never });
  return r.ok ? "ok" : r.code;
};
const viaDue = (k: Case, budget: string, total: string | null) => {
  const c = paid();
  const a = own(k, c);
  const r = marketingDue({ now: "2026-12-20T10:00:00Z",
    today: "2026-12-20", actions: [a], lastServed: [], shared: [],
    connections: [{ client: "test-client", platform: "instagram",
      state: "linked" }],
    daily: [{ client: "test-client", platform: "instagram", limit: 9,
      doneToday: 0 }], spend: facts(k, c, budget, total) } as never);
  return r.ok ? (r.now.length === 1 ? "ok" : r.held[0]!.code)
    : r.code;
};
const callers = [["carry-out by a release", viaCarry],
  ["carry-out by a standing release", viaStanding],
  ["due", viaDue]] as const;

describe("5. the judged action is counted by what it adds", () => {
  describe.each(callers)("%s", (_n, via) => {
    it("an activation of a 400.00 campaign inside 600.00 is allowed", () => {
      const k = { type: "activate", amount: "400.00" };
      expect(via(k, "600.00", "400.00")).toBe("ok");
    });
    it("an update or a pause adds nothing, even with the budget used up",
      () => {
        for (const type of ["update-campaign", "pause"]) {
          expect(via({ type, amount: "400.00" }, "400.00", "400.00"))
            .toBe("ok");
        }
      });
    it("a raise is judged by its difference", () => {
      const raise = (newTotal: string) => ({ type: "raise-campaign-total",
        amount: newTotal, newTotal });
      expect(via(raise("600.00"), "600.00", "400.00")).toBe("ok");
      expect(via(raise("601.00"), "600.00", "400.00"))
        .toBe("above-budget");
      expect(via(raise("300.00"), "400.00", "400.00")).toBe("ok");
    });
    it("a create is judged at its amount", () => {
      const k = (amount: string) => ({ type: "campaign", amount,
        onCampaign: false });
      expect(via(k("600.00"), "600.00", null)).toBe("ok");
      expect(via(k("600.01"), "600.00", null)).toBe("above-budget");
    });
    it("a boost is judged at its amount", () => {
      const k = (amount: string) => ({ type: "boost", amount,
        onCampaign: false });
      expect(via(k("200.00"), "600.00", "400.00")).toBe("ok");
      expect(via(k("200.01"), "600.00", "400.00")).toBe("above-budget");
    });
  });
});

describe("5. one way: the check takes the action", () => {
  it("amount and action together or neither are invalid", () => {
    const base = { budget: "10.00", campaigns: [], actions: [] };
    expect(marketingSpendCheck({ ...base } as never)).toMatchObject({
      ok: false, code: "invalid-request" });
    expect(marketingSpendCheck({ ...base, amount: "1.00",
      action: { id: uid(1) } } as never)).toMatchObject({ ok: false,
      code: "invalid-request" });
  });
});

describe("5. judged as self equals judged once it is done", () => {
  const types = ["campaign", "activate", "pause", "update-campaign",
    "raise-campaign-total", "boost"];
  const money = fc.integer({ min: 0, max: 90_000 });
  const fmt = (n: number) => `${Math.floor(n / 100)}.${String(n % 100)
    .padStart(2, "0")}`;
  it("the answers agree for every type, amount, total and budget", () => {
    const c = paid();
    fc.assert(fc.property(fc.constantFrom(...types), money, money, money,
      money, fc.boolean(), (type, amount, total, newTotal, budget, onC) => {
        const k: Case = { type, amount: fmt(amount), newTotal: fmt(newTotal),
          onCampaign: type === "campaign" || type === "boost" ? false : onC };
        const hasCamp = k.onCampaign !== false;
        const self = viaCarry(k, fmt(budget), hasCamp ? fmt(total) : null);
        // The same facts after it is done: the campaign records now hold
        // what it did, and the action is done and names its campaign.
        const after = (() => {
          const created = type === "campaign";
          const campaigns = created ? [camp(fmt(amount))]
            : !hasCamp ? [] : [camp(type === "raise-campaign-total"
              ? fmt(Math.max(total, newTotal)) : fmt(total))];
          const done = { ...own(k, c), state: "done",
            ...(created ? { item: { type: "campaign", id: C } } : {}) };
          return marketingSpendCheck({ amount: "0.00", budget: fmt(budget),
            campaigns, actions: [done] } as never);
        })();
        expect(self === "ok").toBe(after.ok);
      }), { numRuns: 1500 });
  });
});

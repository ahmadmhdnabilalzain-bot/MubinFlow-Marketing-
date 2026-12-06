import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_NEVER,
  MarketingAgentId,
  MarketingNeverId,
} from "@payroll/contract";
import type { MarketingNeverId as NeverId } from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionRequest } from "../../src/marketing/release";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import {
  marketingFils,
  marketingMoneyFrom,
  marketingSpendCheck,
} from "../../src/marketing/spend";
import {
  action, classes, CLIENT, kindOwner, record, release, TODAY, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const STANDING_FLOOR = 20;
const HARD = ["public", "paid", "sent-to-people", "live-change",
  "sent-to-client"];
const live = classes.filter((c) => c.inProduct);
const money = fc.integer({ min: 0, max: 400_000 }).map(marketingMoneyFrom);
const platform = fc.constantFrom("instagram", "tiktok", "x");
const noOne: NeverId[] = MARKETING_NEVER
  .filter((n) => n.person === "no-one").map((n) => n.id);

const spoil = fc.constantFrom(null, null, null, { status: "ended" },
  { end: "2026-12-19" }, { client: "other-client" }, { owner: "nobody" },
  { level: 2 }, { states: { platforms: "tiktok" } },
  { states: { slots: "slot-9" } }, { limits: undefined });
const arb = fc.record({
  c: fc.constantFrom(...live),
  level: fc.constantFrom(0 as const, 1 as const, 2 as const),
  flags: fc.subarray([...MarketingNeverId.options], { maxLength: 2 }),
  over: spoil, amount: fc.option(money, { nil: undefined }),
  spent: money, count: fc.integer({ min: 0, max: 5 }),
  perDay: fc.option(fc.integer({ min: 1, max: 5 }), { nil: undefined }),
  cap: fc.option(money, { nil: undefined }),
  one: fc.option(money, { nil: undefined }),
  replies: fc.constantFrom("client" as const, "agents" as const, null),
  platform, holds: fc.subarray(["instagram", "tiktok", "x"] as const),
  enforced: fc.boolean(), arabic: fc.boolean(), released: fc.boolean(),
  wrongAgent: fc.boolean(),
});
type Case = typeof arb extends fc.Arbitrary<infer T> ? T : never;

function build(k: Case): MarketingActionRequest {
  const c = k.c;
  const limits = { ...(k.cap ? { budgetCap: k.cap } : {}),
    ...(k.one ? { perActionCap: k.one } : {}),
    ...(k.perDay ? { perDay: k.perDay } : {}) };
  const rec = c.standing === null ? undefined : record(c, {
    level: k.level === 2 ? 2 : 1, limits, ...(k.over ?? {}) });
  const agent = k.wrongAgent ? MarketingAgentId.options[0]!
    : c.owner === "all" ? "copywriter" : c.owner;
  return { action: c.id, agent, client: CLIENT, level: k.level,
    today: TODAY, flags: k.flags, platform: k.platform, item: "slot-1",
    replies: k.replies, holds: k.holds, totalEnforced: k.enforced,
    arabic: k.arabic, clientReleasedPiece: k.released,
    ...(k.amount ? { amount: k.amount } : {}),
    ...(rec ? { record: rec, usage: usage(rec, { amountSpent: k.spent,
      actionsPerDay: [{ day: TODAY, count: k.count }] }) } : {}),
  } as MarketingActionRequest;
}

/** The rules again, written plainly, for what a standing basis needs. */
function standingHolds(r: MarketingActionRequest, c: Class): boolean {
  const rec = r.record!;
  const fils = (m?: string) => (m === undefined ? 0 : marketingFils(m)!);
  const lim = rec.limits ?? {};
  const spent = fils(r.usage?.amountSpent);
  const today = (r.usage?.actionsPerDay ?? []).filter((d) =>
    d.day === TODAY).reduce((n, d) => n + d.count, 0);
  const named = (w: string, v: string | undefined) =>
    rec.states[w] === undefined || (v !== undefined
      && rec.states[w].split(/[,;\n]/).map((s) => s.trim().toLowerCase())
        .includes(v));
  return rec.kind === c.standing && rec.client === r.client
    && rec.owner === kindOwner(c) && rec.status === "active"
    && TODAY >= rec.start && TODAY <= rec.end && rec.level <= r.level
    && named("platforms", r.platform) && named("slots", r.item)
    && (c.kind !== "paid" || (lim.budgetCap !== undefined
      && r.amount !== undefined))
    && (lim.perActionCap === undefined || r.amount === undefined
      || fils(r.amount) <= fils(lim.perActionCap))
    && (lim.budgetCap === undefined || r.amount === undefined
      || fils(r.amount) + spent <= fils(lim.budgetCap))
    && (lim.perDay === undefined || today + 1 <= lim.perDay);
}

describe("nothing outward is allowed without a record or a person", () => {
  it("decisions of every kind", () => {
    let standing = 0;
    const prop = fc.property(arb, (k) => {
      const r = build(k);
      const d = marketingDecideAction(r);
      if (!d.ok) return;
      const c = k.c;
      expect(c.owner === "all" || c.owner === r.agent).toBe(true);
      if (c.kind === "protective") return;
      expect(r.flags.some((f) => noOne.includes(f))).toBe(false);
      expect(r.flags).toEqual([]);
      if (HARD.includes(c.kind) || c.kind === "paid") {
        expect(d.basis).toBe("standing");
      }
      if (d.basis === "standing") {
        standing += 1;
        expect(r.level).toBeGreaterThan(0);
        expect(standingHolds(r, c)).toBe(true);
        if (c.kind === "paid") expect(r.totalEnforced).toBe(true);
        if (c.kind === "public") {
          expect(r.holds?.includes(r.platform!)).toBe(false);
        }
      }
    });
    // Random draws explore; one fixed draw makes the coverage count
    // below the same on every run, whatever the clock or the machine.
    fc.assert(prop, { numRuns: 10000 });
    standing = 0;
    fc.assert(prop, { seed: 20261206, numRuns: 30000 });
    expect(standing).toBeGreaterThan(STANDING_FLOOR);
  });
  it("a no-one flag is never allowed, nor carried out", () => {
    fc.assert(fc.property(arb, fc.constantFrom(...noOne), (k, f) => {
      const r = { ...build(k), flags: [f, ...k.flags] };
      if (k.c.kind === "protective") return;
      expect(marketingDecideAction(r).ok).toBe(false);
      const { action: _a, agent: _g, client: _c, flags: _f, ...facts } = r;
      const cl: Class = k.c;
      const out = marketingMayCarryOut({ action: action(cl, { agent:
        r.agent }), facts, flags: r.flags.map((id) => ({ id,
        raisedAt: "2026-12-20T07:00:00Z" })), releases: [release()] });
      expect(out.ok).toBe(false);
    }), { numRuns: 4000 });
  });
});

describe("never above a limit, however the spend is split", () => {
  const paid = live.find((c) => c.kind === "paid" && c.level2 === "standing"
    && c.owner !== "all")!;
  it("a run of requests under one record", () => {
    fc.assert(fc.property(
      fc.array(fc.integer({ min: 0, max: 30_000 }), { maxLength: 60 }),
      fc.integer({ min: 0, max: 100_000 }),
      fc.integer({ min: 0, max: 30_000 }),
      fc.option(fc.integer({ min: 1, max: 6 }), { nil: undefined }),
      (parts, cap, one, perDay) => {
        const rec = record(paid, { limits: { budgetCap: marketingMoneyFrom(cap),
          perActionCap: marketingMoneyFrom(one),
          ...(perDay ? { perDay } : {}) } });
        let spent = 0;
        let count = 0;
        for (const p of parts) {
          const d = marketingDecideAction({ action: paid.id,
            agent: paid.owner as never, client: CLIENT, level: 2,
            today: TODAY, flags: [], amount: marketingMoneyFrom(p),
            platform: "instagram", item: "slot-1", totalEnforced: true,
            record: rec, usage: usage(rec, { amountSpent:
              marketingMoneyFrom(spent), actionsPerDay: [{ day: TODAY,
                count }] }) });
          if (!d.ok) continue;
          spent += p;
          count += 1;
          expect(p).toBeLessThanOrEqual(one);
          expect(spent).toBeLessThanOrEqual(cap);
          if (perDay) expect(count).toBeLessThanOrEqual(perDay);
        }
      }), { numRuns: 1000 });
  });
  it("the spend check holds the boosting budget across both", () => {
    fc.assert(fc.property(
      fc.array(fc.integer({ min: 0, max: 30_000 }), { maxLength: 50 }),
      fc.integer({ min: 0, max: 100_000 }), (parts, budget) => {
        const stored: { id: string; amount: string; state: string }[] = [];
        let total = 0;
        parts.forEach((p, n) => {
          const r = marketingSpendCheck({ amount: marketingMoneyFrom(p),
            budget: marketingMoneyFrom(budget), campaigns: [],
            actions: stored as never });
          if (!r.ok) return;
          total += p;
          stored.push({ id: uid(n + 1), amount: marketingMoneyFrom(p),
            state: "stored" });
        });
        expect(total).toBeLessThanOrEqual(budget);
      }), { numRuns: 1000 });
  });
});

describe("a bad release never carries an action out", () => {
  const c = live.find((x) => x.kind === "public" && x.level1 === "person"
    && x.level2 === "person")!;
  const facts = { level: 1 as const, today: TODAY, platform: "instagram" as
    const, replies: "agents" as const, arabic: false, holds: [] };
  const run = (rs: unknown[]) => marketingMayCarryOut({ action: action(c),
    facts, flags: [], releases: rs as never });
  const mutants: object[] = [
    { by: { userId: "u", name: "Bot", role: "copywriter" } },
    { by: { userId: "u", name: "Bot", role: "ppc-specialist" } },
    { by: { userId: "u", name: "M", role: "client-member" } },
    { actions: [{ action: uid(8), payloadHash: "a".repeat(64) }] },
    { actions: [{ action: uid(1), payloadHash: "c".repeat(64) }] },
    { withdrawnAt: "2026-12-20T09:30:00Z" },
    { client: "other-client" },
    { personKind: "operator" },
    { screen: "nowhere" },
  ];
  it("the control: a good release does", () => {
    expect(run([release()]).ok).toBe(true);
  });
  it("each fault, alone or in a crowd, is refused", () => {
    fc.assert(fc.property(fc.constantFrom(...mutants),
      fc.array(fc.constantFrom(...mutants), { maxLength: 4 }),
      (m, more) => {
        const bad = [m, ...more].map((x, n) => release({ id: uid(20 + n),
          ...x }));
        expect(run(bad).ok).toBe(false);
      }), { numRuns: 500 });
  });
});

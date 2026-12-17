import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
  MarketingAgentId,
  MarketingNeverId,
  MarketingStandingReleaseId,
} from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingStandingRelease,
} from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import { recordOf } from "./outward-kit";
import type { MarketingActionRequest } from "../../src/marketing/release";

const TODAY = "2026-12-20";
const CLIENT = "test-client";
// shown-to-client is not hard: the host puts it in the client's inbox.
const HARD = ["public", "paid", "sent-to-people", "live-change",
  "sent-to-client"];
const ownerOf = (kind: string | null) => MARKETING_STANDING_RELEASES
  .find((k) => k.id === kind)?.owner;
const usageOf = (spent = "0.00") => ({ record: "r1", client: CLIENT,
  period: `${TODAY.slice(0, 7)}-01-31d`, amountSpent: spent,
    actionsPerDay: [] });
const cents = (m: string) => Number(m.replace(".", ""));

const money = fc.integer({ min: 0, max: 5_000_000 }).map((n) =>
  `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`);
const day = fc.integer({ min: 0, max: 60 }).map((n) =>
  new Date(Date.UTC(2026, 10, 20 + n)).toISOString().slice(0, 10));

const recordArb = fc.record({
  id: fc.constant("r1"),
  kind: fc.constantFrom(...MarketingStandingReleaseId.options),
  client: fc.constantFrom(CLIENT, "other-client"),
  owner: fc.constantFrom(...MarketingAgentId.options),
  states: fc.constant({}),
  level: fc.constantFrom(1 as const, 2 as const),
  start: day, end: day,
  status: fc.constantFrom("active" as const, "ended" as const,
    "revoked" as const),
  releasedBy: fc.constant({ name: "Layla", role: "Director" }),
  releasedOn: day,
  limits: fc.option(fc.record({ perActionCap: fc.option(money,
    { nil: undefined }), budgetCap: fc.option(money, { nil: undefined }) }),
  { nil: undefined }),
}) as unknown as fc.Arbitrary<MarketingStandingRelease>;

const requestArb: fc.Arbitrary<MarketingActionRequest> = fc.record({
  action: fc.constantFrom(...MARKETING_ACTION_CLASSES.map((c) => c.id)),
  agent: fc.constantFrom(...MarketingAgentId.options),
  client: fc.constant(CLIENT),
  level: fc.constantFrom(0 as const, 1 as const, 2 as const),
  today: fc.constant(TODAY),
  flags: fc.subarray([...MarketingNeverId.options], { maxLength: 2 }),
  amount: fc.option(money, { nil: undefined }),
  record: fc.option(recordArb, { nil: undefined }),
  usage: fc.option(money.map(usageOf), { nil: undefined }),
  totalEnforced: fc.boolean(),
  replies: fc.constantFrom("client" as const, "agents" as const, null),
}).map((r) => {
  const out = { ...r } as Record<string, unknown>;
  for (const k of ["amount", "record", "usage"]) {
    if (out[k] === undefined) delete out[k];
  }
  return out as MarketingActionRequest;
});

function checkRecord(r: MarketingActionRequest, standing: string | null) {
  const rec = r.record!;
  expect(rec.kind).toBe(standing);
  expect(rec.client).toBe(r.client);
  expect(rec.owner).toBe(ownerOf(standing));
  expect(rec.status).toBe("active");
  expect(TODAY >= rec.start && TODAY <= rec.end).toBe(true);
  expect(rec.level <= r.level).toBe(true);
  for (const cap of [rec.limits?.perActionCap, rec.limits?.budgetCap]) {
    if (r.amount !== undefined && cap !== undefined) {
      expect(cents(r.amount) <= cents(cap)).toBe(true);
    }
  }
}

describe("no agent releases what a person must release", () => {
  it("holds for random requests, records and flags", () => {
    fc.assert(fc.property(requestArb, (r) => {
      const c = MARKETING_ACTION_CLASSES.find((x) => x.id === r.action)!;
      const d = marketingDecideAction(r);
      if (!d.ok) return;
      expect(c.owner === "all" || c.owner === r.agent).toBe(true);
      if (HARD.includes(c.kind)) {
        expect(r.level).toBeGreaterThan(0);
        expect(r.flags).toHaveLength(0);
      }
      if (d.basis === "standing") checkRecord(r, c.standing);
      if (d.basis === "protective") expect(c.kind).toBe("protective");
      if (d.basis === "alone") expect(c.kind).not.toBe("protective");
    }), { numRuns: 20000 });
  });
});

describe("every class, every level, every agent", () => {
  const rec = (c: { standing: string | null }, _a: string,
    over: object = {}) => ({
    id: "r1", kind: c.standing, client: CLIENT, owner: ownerOf(c.standing),
    states: {}, limits: { budgetCap: "9000.00" },
    level: 2, start: "2026-12-01", end: "2027-06-01", status: "active",
    releasedBy: { name: "L", role: "D" }, releasedOn: "2026-11-30", ...over,
  }) as unknown as MarketingStandingRelease;
  const spoils = (c: { standing: string | null }): object[] => [
    { status: "ended" }, { status: "revoked" }, { end: "2026-12-19" },
    { start: "2026-12-21" }, { client: "other-client" }, { owner: "nobody" },
    { kind: MarketingStandingReleaseId.options.find((k) => k !== c.standing) },
  ];
  it("holds for each combination with a good or a spoiled record", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      for (const level of [0, 1, 2] as const) {
        for (const agent of MarketingAgentId.options) {
          const base = { action: c.id, agent, client: CLIENT, level,
            today: TODAY, flags: [], amount: "10.00", usage: usageOf(),
            totalEnforced: true, replies: "agents" } as
            MarketingActionRequest;
          const hard = HARD.includes(c.kind);
          const owns = c.owner === "all" || c.owner === agent;
          const good = marketingDecideAction({ ...base,
            record: rec(c, agent) });
          if (!owns) expect(good.ok).toBe(false);
          if (hard && level === 0) expect(good.ok).toBe(false);
          if (c.kind === "shown-to-client" && owns && c.inProduct) {
            expect(HARD).not.toContain(c.kind);
            expect(marketingDecideAction(base))
              .toEqual({ ok: true, basis: "alone" });
          }
          if (c.kind !== "protective") {
            const flagged = marketingDecideAction({ ...base,
              record: rec(c, agent), flags: ["spend-above-a-limit"] });
            expect(flagged.ok).toBe(false);
          }
          for (const s of spoils(c)) {
            const d = marketingDecideAction({ ...base,
              record: rec(c, agent, s) });
            expect(d.ok && d.basis === "standing").toBe(false);
          }
        }
      }
    }
  });
  it("a record cannot make a person-cell action alone", () => {
    const all: readonly { id: MarketingActionClassId; owner: string;
      kind: string; level1: string; standing: string | null }[] =
      MARKETING_ACTION_CLASSES;
    const c = all.find((x) => x.level1 === "person"
      && x.kind !== "protective" && x.owner !== "all"
      && x.standing !== null)!;
    const agent = c.owner as MarketingAgentId;
    const d = marketingDecideAction({ action: c.id, agent, client: CLIENT,
      level: 1, today: TODAY, flags: [], record: rec(c, agent),
      usage: usageOf(), totalEnforced: true, replies: "agents",
      amount: "10.00" });
    expect(d.ok).toBe(false);
  });
});

describe("the standing basis is reached and holds", () => {
  type C = (typeof MARKETING_ACTION_CLASSES)[number];
  const pool: readonly C[] = MARKETING_ACTION_CLASSES.filter(
    (c) => c.standing !== null && (c.kind as string) !== "protective");
  const spoils: (object | null)[] = [null, null, null,
    { status: "ended" }, { end: "2026-12-19" }, { client: "other-client" },
    { owner: "nobody" }];
  const fit = (c: C, _agent: string, over: object | null) => recordOf(
    c.standing, { id: "r1", client: CLIENT, level: 1,
      limits: { perActionCap: "100.00", budgetCap: "5000.00" },
      ...(over && "owner" in over ? { owner: "nobody" } : {}),
      ...over });
  it("builds fitting records for a share of runs and they pass", () => {
    let runs = 0;
    let standing = 0;
    const cells = pool.flatMap((c) => ([0, 1, 2] as const).filter((l) =>
      [c.level0, c.level1, c.level2][l] === "standing")
      .map((l) => [c, l] as const));
    const small = fc.integer({ min: 0, max: 10_000 }).map((n) =>
      `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`);
    fc.assert(fc.property(fc.constantFrom(...cells),
      fc.constantFrom(...spoils), small, ([c, level], spoil, amt) => {
        const agent = (c.owner === "all" ? "copywriter" : c.owner) as
          MarketingAgentId;
        const r = { action: c.id, agent, client: CLIENT, level,
          today: TODAY, flags: [], amount: amt, usage: usageOf(),
          totalEnforced: true, replies: "agents", arabic: false, holds: [],
          platform: "instagram", item: "slot-1",
          spend: { budget: "9000.00", campaigns: [], actions: [] },
          record: fit(c, agent, spoil) } as MarketingActionRequest;
        const d = marketingDecideAction(r);
        runs += 1;
        if (d.ok && d.basis === "standing") {
          standing += 1;
          expect(spoil).toBeNull();
          expect(level).toBeGreaterThan(0);
          expect(cents(amt) <= cents("100.00")).toBe(true);
        }
      }), { numRuns: 3000 });
    expect(runs).toBeGreaterThan(0);
    expect(standing).toBeGreaterThan(runs / 20);
  });
});

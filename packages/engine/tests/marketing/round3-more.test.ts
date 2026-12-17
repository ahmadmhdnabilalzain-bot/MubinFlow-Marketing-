import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_NEVER, MARKETING_SCREENS, MARKETING_STANDING_RELEASES }
  from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import * as engine from "../../src/marketing";
import { marketingMayCarryOut } from "../../src/marketing/carry-out";
import {
  marketingOnSwitch,
  marketingStandingFromPlan,
} from "../../src/marketing/standing-plan";
import { marketingDue } from "../../src/marketing/due";
import {
  action, classBy, operatorRelease, release, request, spendFacts, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  coveringKind, envelope, facts, signer, unlessStanding,
} from "./helpers";
import { recordOf } from "./outward-kit";

describe("2. nothing throws, whatever it is given", () => {
  const fns: [string, (x: unknown) => unknown][] = [
    ["decide", engine.marketingDecideAction as never],
    ["carry", engine.marketingMayCarryOut as never],
    ["batch", engine.marketingMayCarryOutBatch as never],
    ["fits", engine.marketingRecordFits as never],
    ["covers", engine.marketingStandingCovers as never],
    ["plan", engine.marketingStandingFromPlan as never],
    ["switch", engine.marketingOnSwitch as never],
    ["spend", engine.marketingSpendCheck as never],
    ["due", engine.marketingDue as never],
  ];
  // Two empty lists are a valid, empty batch: not junk.
  const notEmptyList = fc.anything().filter((v) => !Array.isArray(v)
    || v.length > 0);
  const stuff = fc.oneof(fc.anything(), fc.constant(undefined),
    fc.constant(null), fc.record({ action: fc.anything(),
      facts: fc.anything(), flags: fc.anything(), releases: fc.anything(),
      items: notEmptyList, usage: notEmptyList, records: fc.anything(),
      spend: fc.anything(), plan: fc.anything(), approval: fc.anything() },
    { requiredKeys: [] }));
  it.each(fns)("%s refuses what it cannot read, and never throws",
    (_n, fn) => {
      fc.assert(fc.property(stuff, (x) => {
        const r = fn(x) as { ok?: boolean } | null;
        expect(r).not.toBeNull();
        expect(r!.ok).toBe(false);
      }), { numRuns: 400 });
    });
  it("the small helpers answer null or false", () => {
    fc.assert(fc.property(fc.anything(), (x) => {
      expect(engine.marketingFils(x)).toBeNull();
      expect(engine.marketingMoneyOf(x) === null
        || typeof x === "number").toBe(true);
      expect(engine.marketingAsksPerson(x as never)).toBe(false);
    }), { numRuns: 300 });
  });
  it("the named shapes", () => {
    const c = classBy((x) => x.kind === "public");
    for (const bad of [undefined, null, {}, { action: null },
      { action: action(c) }, { action: action(c), facts: {} },
      { action: action(c), facts: {}, flags: [] }]) {
      expect(marketingMayCarryOut(bad as never)).toMatchObject({ ok: false,
        code: "invalid-request" });
    }
    for (const bad of [undefined, {}, { items: [] }, { usage: [] },
      { items: [null], usage: [] },
      { items: [{ action: null }], usage: [] }]) {
      expect(engine.marketingMayCarryOutBatch(bad as never))
        .toMatchObject({ ok: false, code: "invalid-request" });
    }
  });
  it("garbage clocks and dates", () => {
    const c = classBy((x) => x.kind === "public");
    const r = request(c, { today: "tomorrow" });
    expect(engine.marketingDecideAction(r)).toMatchObject({ ok: false,
      code: "invalid-request" });
    expect(marketingDue({ now: "later", today: "2026-12-20", actions: [],
      lastServed: [], shared: [], daily: [], connections: [] } as never))
      .toMatchObject({ ok: false, code: "invalid-request" });
    expect(marketingDue({ now: "2026-12-20T10:00:00Z", today: "x",
      actions: [], lastServed: [], shared: [], daily: [],
      connections: [] } as never)).toMatchObject({ ok: false });
    expect(marketingOnSwitch({ today: "x" } as never)).toMatchObject({
      ok: false, code: "invalid-request" });
  });
});

describe("7. waivedBy from the data", () => {
  const e = unlessStanding();
  const rel = (o: object = {}): MarketingMove => ({ kind: "release",
    by: "Layla", date: "2026-12-06", level: 2, standingRelease: "calendar-1",
    ...o }) as MarketingMove;
  const run = (f: object) => {
    const env = envelope(e, { status: "signed-off", signOff: { by:
      signer(e), date: "2026-12-02" } });
    const r = marketingApplyMove(env, rel(), facts(e, {
      standingRelease: recordOf(coveringKind(e), { id: "calendar-1",
        client: "test-client" }), ...f }));
    return r.ok ? "ok" : r.code;
  };
  it("the row's own list is read: no facts needed", () => {
    expect(run({})).toBe("ok");
  });
  it("facts may narrow, never widen", () => {
    expect(run({ waivedBy: [] })).toBe("standing-release-invalid");
    expect(run({ waivedBy: ["reply-rules"] })).toBe(
      "standing-release-invalid");
    expect(run({ waivedBy: [coveringKind(e), "reply-rules"] })).toBe("ok");
  });
});

describe("8. the carry across two switches", () => {
  const docs = ["content-calendar", "lifecycle-map", "community-rules",
    "budget-allocation", "paid-media-plan"].map((artifact) =>
    ({ artifact, version: 1 }));
  const plan = { approval: { id: uid(1), client: "test-client",
    period: "2026-12-01-31d", approvedBy: { userId: "u", name: "F",
      role: "client-owner" }, approvedAt: "2026-12-03T08:00:00Z",
    budgets: { contentCreating: "3000.00", boostingAndOthers: "1500.00" },
    documents: docs, standingReleases: [],
    charge: uid(2) } as never, replies: "agents" as const };
  const made = (level: 1 | 2) => {
    const r = marketingStandingFromPlan({ ...plan, level,
      releasedOn: "2026-12-03" });
    if (!r.ok) throw new Error(r.message);
    return r.create;
  };
  const sw = (from: 0 | 1 | 2, to: 0 | 1 | 2, today: string, records:
    ReturnType<typeof made>, usages: object[]) => marketingOnSwitch({ plan,
    from, to, today, records, usage: usages as never });
  const paidUse = (rs: ReturnType<typeof made>, spent: Record<string, string>
    = {}) => rs.filter((r) => r.limits?.budgetCap).map((r) => usage(r, {
    amountSpent: spent[r.kind] ?? "0.00" }));
  it("2 to 1 to 2 keeps the 400.00 already spent", () => {
    const first = made(2);
    const down = sw(2, 1, "2026-12-10", first, paidUse(first,
      { "released-paid-plan": "400.00" }));
    if (!down.ok) throw new Error(down.message);
    const all = [...first, ...down.issue];
    const ended = first.map((r) => r.id);
    const live = all.map((r) => ended.includes(r.id)
      ? { ...r, status: "ended" as const } : r);
    expect(down.issue.map((r) => r.kind)).not.toContain("released-paid-plan");
    const up = sw(1, 2, "2026-12-11", live, paidUse(live,
      { "released-paid-plan": "400.00" }));
    if (!up.ok) throw new Error(up.message);
    const again = up.issue.find((r) => r.kind === "released-paid-plan")!;
    expect(again.limits?.budgetCap).toBe("1100.00");
  });
  it("a missing usage for any paid record of the period is refused", () => {
    const first = made(2);
    const live = first.map((r) => ({ ...r, status: "ended" as const }));
    const some = paidUse(live).slice(1);
    expect(sw(1, 2, "2026-12-11", live, some)).toMatchObject({ ok: false,
      code: "usage-missing" });
  });
  it("the same level still ends an active record above it", () => {
    const first = made(2);
    const r = sw(1, 1, "2026-12-11", first, paidUse(first));
    if (!r.ok) throw new Error(r.message);
    expect(r.end.sort()).toEqual(first.map((x) => x.id).sort());
    expect(r.issue).toEqual([]);
  });
});

describe("9. the usage of another period", () => {
  const c = classBy((x) => x.kind === "paid" && x.level2 === "standing"
    && x.standing === "released-paid-plan");
  it("last month's usage does not let a 60.00 action through", () => {
    const a = action(c, { amount: "60.00", dueAt: "2026-12-20T08:00:00Z",
      allowedBy: { by: "standing", record: "rec-1" } });
    const i = { now: "2026-12-20T10:00:00Z", today: "2026-12-20",
      actions: [a], lastServed: [], shared: [],
      connections: [{ client: "test-client", platform: "instagram",
        state: "linked" }],
      daily: [{ client: "test-client", platform: "instagram", limit: 9,
        doneToday: 0 }],
      records: [{ id: "rec-1", client: "test-client", budgetCap: "100.00" }],
      spend: spendFacts() };
    const u = (period: string) => [{ record: "rec-1", client:
      "test-client", period, amountSpent: "50.00", actionsPerDay: [] }];
    const old = marketingDue({ ...i, usage: u("2026-11-01-31d") } as never);
    expect(old.ok && old.held[0]).toMatchObject({
      code: "usage-wrong-period" });
    const cur = marketingDue({ ...i, usage: u("2026-12-01-31d") } as never);
    expect(cur.ok && cur.held[0]).toMatchObject({ code: "record-limit" });
  });
});

describe("12. pairs and triples of reasons against each release set", () => {
  const c = classBy((x) => x.kind === "paid" && x.level1 === "person"
    && x.standing === "released-paid-plan");
  const cp = (c.person ?? "client") as "client" | "operator";
  const AT = "2026-12-20T07:00:00Z";
  const reasons = ["flagClient", "flagOperator", "hold", "arabic",
    "total"] as const;
  type R = (typeof reasons)[number];
  const person = (r: R): "client" | "operator" => ({ flagClient: "client",
    flagOperator: "operator", hold: cp, arabic: "client",
    total: "client" } as const)[r];
  const sets = [[], ["client"], ["operator"], ["client", "operator"]] as
    ("client" | "operator")[][];
  const subsets = reasons.flatMap((a, i) => [[a],
    ...reasons.slice(i + 1).flatMap((b, j) => [[a, b],
      ...reasons.slice(i + j + 2).map((d) => [a, b, d])])]) as R[][];
  it("a release carries it out iff every needed kind released", () => {
    for (const chosen of subsets) {
      for (const have of sets) {
        const flags = chosen.filter((r) => r.startsWith("flag")).map((r) =>
          ({ id: (r === "flagClient" ? MARKETING_NEVER.find((n) =>
            n.person === "client") : MARKETING_NEVER.find((n) =>
            n.person === "operator"))!.id as MarketingNeverId,
          raisedAt: AT }));
        const rels = have.map((k, n) => (k === "client"
          ? release({ id: uid(40 + n) }) : operatorRelease({
            id: uid(40 + n) })));
        const i = {
          action: action(c, { carriesArabic: chosen.includes("arabic") }),
          facts: { ...(request(c, { level: 1 }) as object),
            totalEnforced: !chosen.includes("total"),
            holds: chosen.includes("hold") ? ["instagram"] : [] } as never,
          flags, releases: rels };
        const f = i.facts as Record<string, unknown>;
        for (const k of ["action", "agent", "client", "flags", "platform",
          "item", "arabic", "amount"]) delete f[k];
        const need = new Set<string>([cp, ...chosen.map(person)]);
        const expected = [...need].every((k) => have.includes(k as never));
        expect(marketingMayCarryOut(i as never).ok,
          `${chosen.join("+")} / ${have.join("+")}`).toBe(expected);
      }
    }
  });
});

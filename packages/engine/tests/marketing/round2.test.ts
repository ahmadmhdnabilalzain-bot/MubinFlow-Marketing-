import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_NEVER,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionRequest } from "../../src/marketing/release";
import {
  marketingMayCarryOut,
  marketingMayCarryOutBatch,
} from "../../src/marketing/carry-out";
import type { MarketingCarryInput } from "../../src/marketing/carry-out";
import { marketingStandingCovers } from "../../src/marketing/standing-cover";
import { marketingSpendCheck } from "../../src/marketing/spend";
import {
  action, classBy, codeOf, CLIENT, operatorRelease, record, release,
  request, spendFacts, TODAY, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const flagOf = (p: string) => MARKETING_NEVER.find((n) => n.person === p)!
  .id as MarketingNeverId;
const pub = () => classBy((c) => c.kind === "public"
  && c.level2 === "standing" && !/reply/.test(c.id));
const paid = () => classBy((c) => c.kind === "paid"
  && c.level2 === "standing" && c.owner !== "all"
  && c.standing === "released-paid-plan");
const persons = (d: ReturnType<typeof marketingDecideAction>) =>
  d.ok ? [] : d.persons;

function carry(c: Class, facts: object, over: Partial<MarketingCarryInput>
  = {}): MarketingCarryInput {
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic, amount, ...rest } = request(c, facts);
  const own = { ...(amount && c.kind === "paid" ? { amount } : {}),
    ...(arabic !== undefined ? { carriesArabic: arabic } : {}) };
  return { action: action(c, own), facts: rest, flags: [], releases: [],
    ...over };
}

describe("1. the persons are the union of every reason", () => {
  it("an operator's flag does not hide the Arabic rule", () => {
    const d = marketingDecideAction(request(pub(),
      { arabic: true, flags: [flagOf("operator")] }));
    expect(codeOf(d)).toBe("flagged");
    expect(persons(d)).toEqual(["operator", "client"]);
  });
  it("an operator's release alone does not stand in for the client", () => {
    const c = pub();
    const i = carry(c, { arabic: true }, { flags: [{ id: flagOf("operator"),
      raisedAt: "2026-12-20T07:00:00Z" }] });
    const ops = { ...i, releases: [operatorRelease()] };
    expect(marketingMayCarryOut(ops).ok).toBe(false);
    const both = { ...i, releases: [operatorRelease(), release({
      id: uid(4) })] };
    expect(marketingMayCarryOut(both).ok).toBe(true);
  });
  it("a hold, a person cell and an unenforced total add the class's "
    + "person and the client", () => {
    const d = marketingDecideAction(request(paid(), { level: 1,
      totalEnforced: false, holds: ["instagram"] }));
    expect(persons(d)).toEqual(["client"]);
    expect(codeOf(d)).toBe("platform-hold");
  });
  it("a no-one flag still refuses outright", () => {
    const d = marketingDecideAction(request(pub(), { arabic: true,
      flags: [flagOf("operator"), flagOf("no-one")] }));
    expect(codeOf(d)).toBe("never-automatic");
  });
});

describe("2. every date is checked", () => {
  const c = pub();
  const flags = (raisedAt: string) => [{ id: flagOf("client"), raisedAt }];
  it.each(["soon", "2026-12-20", "", "2026-13-40T99:00:00Z"])(
    "a flag raised at %s is invalid", (raisedAt) => {
      const i = carry(c, {}, { flags: flags(raisedAt),
        releases: [release()] });
      expect(marketingMayCarryOut(i)).toMatchObject({ ok: false,
        code: "invalid-request" });
    });
  it("an unparseable date in a release is invalid", () => {
    for (const over of [{ at: "never" }, { withdrawnAt: "x" }]) {
      const i = carry(c, {}, { releases: [release(over)] });
      expect(marketingMayCarryOut(i)).toMatchObject({ ok: false,
        code: "invalid-request" });
    }
  });
  it("an unparseable date in a record or today is invalid", () => {
    const r = request(pub());
    expect(codeOf(marketingDecideAction({ ...r, today: "soon" })))
      .toBe("invalid-request");
    expect(codeOf(marketingDecideAction({ ...r, record: record(pub(),
      { end: "later" }) }))).toBe("invalid-request");
  });
  it("covers refuses a bad today and bad records", () => {
    const doc = "copy-deliverable" as never;
    expect(marketingStandingCovers({ artifact: doc, client: CLIENT,
      level: 2, today: "soon", records: [] }).ok).toBe(false);
  });
});

describe("3. one usage snapshot, many actions", () => {
  const c = paid();
  const rec = record(c, { limits: { budgetCap: "50.00",
    perActionCap: "50.00" } });
  const item = (n: number) => { const i = carry(c, { level: 2,
    amount: "10.00", record: rec, usage: undefined });
    const { usage: _u, spend: _s, ...facts } = i.facts;
    return { ...i, action: action(c, { id: uid(100 + n), amount: "10.00",
      idempotencyKey: `idem-${String(n).padStart(8, "0")}` }), facts }; };
  const run = (n: number, spend = spendFacts()) =>
    marketingMayCarryOutBatch({ items: Array.from({ length: n }, (_, k) =>
      item(k)), usage: [usage(rec)], spend });
  it("ten of 10.00 against a record cap of 50.00: only five pass", () => {
    const r = run(10);
    if (!r.ok) throw new Error(r.message);
    const ok = r.results.filter((x) => x.answer.ok);
    expect(ok.length).toBe(5);
    expect(r.usage[0]!.amountSpent).toBe("50.00");
    expect(r.usage[0]!.actionsPerDay).toEqual([{ day: TODAY, count: 5 }]);
  });
  it("the same ten judged one by one on one snapshot all pass: the "
    + "reason for the batch", () => {
    const one = marketingMayCarryOut(item(0));
    expect(one.ok).toBe(false);
    const alone = marketingMayCarryOut({ ...item(0), facts: { ...item(0)
      .facts, usage: usage(rec), spend: spendFacts() } });
    expect(alone.ok).toBe(true);
  });
  it("the period's boosting budget binds across the batch", () => {
    const big = record(c, { limits: { budgetCap: "900.00" } });
    const i = (n: number) => ({ ...item(n), facts: { ...item(n).facts,
      record: big } });
    const r = marketingMayCarryOutBatch({ items: [0, 1, 2, 3, 4, 5, 6]
      .map(i), usage: [usage(big)], spend: spendFacts({ budget: "30.00" }) });
    if (!r.ok) throw new Error(r.message);
    expect(r.results.filter((x) => x.answer.ok).length).toBe(3);
  });
  it("the daily limit binds across the batch", () => {
    const day = record(c, { limits: { budgetCap: "900.00", perDay: 2 } });
    const i = (n: number) => ({ ...item(n), facts: { ...item(n).facts,
      record: day } });
    const r = marketingMayCarryOutBatch({ items: [0, 1, 2, 3].map(i),
      usage: [usage(day)], spend: spendFacts() });
    if (!r.ok) throw new Error(r.message);
    expect(r.results.filter((x) => x.answer.ok).length).toBe(2);
  });
  it("refuses an action listed twice", () => {
    const r = marketingMayCarryOutBatch({ items: [item(0), item(0)],
      usage: [usage(rec)], spend: spendFacts() });
    expect(r).toMatchObject({ ok: false, code: "invalid-request" });
  });
  it("a batch does not count the batch's own stored actions twice", () => {
    const stored = [0, 1].map((n) => ({ id: uid(100 + n), amount: "10.00",
      state: "stored" as const }));
    const r = run(5, spendFacts({ budget: "50.00", actions: stored }));
    if (!r.ok) throw new Error(r.message);
    expect(r.results.filter((x) => x.answer.ok).length).toBe(5);
  });
});

describe("4. a paid decision runs the spend check", () => {
  const c = paid();
  it("needs the spend facts", () => {
    const { spend: _s, ...bare } = request(c);
    expect(codeOf(marketingDecideAction(bare as MarketingActionRequest)))
      .toBe("invalid-request");
  });
  it("refuses while the boosting budget is spent", () => {
    const r = request(c, { amount: "50.00", spend: spendFacts({
      budget: "100.00", campaigns: [{ id: uid(7), total: "60.00",
        totalEnforced: true }] }) });
    expect(codeOf(marketingDecideAction(r))).toBe("above-budget");
  });
  it("allows up to what remains", () => {
    const r = request(c, { amount: "50.00", spend: spendFacts({
      budget: "100.00", campaigns: [{ id: uid(7), total: "50.00",
        totalEnforced: true }] }) });
    expect(codeOf(marketingDecideAction(r))).toBe("ok");
  });
  it("a person's release of a paid action is held to it too", () => {
    const i = carry(c, { level: 1, amount: "50.00", spend: spendFacts({
      budget: "40.00" }) }, { releases: [release()] });
    expect(marketingMayCarryOut(i)).toMatchObject({ ok: false,
      code: "above-budget" });
  });
});

describe("5 and 6. the record at the door, and who owns it", () => {
  it("a record that fails the contract is invalid, not trusted", () => {
    const r = request(pub());
    const bad = { ...r.record!, states: {} };
    expect(codeOf(marketingDecideAction({ ...r, record: bad })))
      .toBe("invalid-request");
  });
  it("covers ignores a record that is not the owner's or not valid", () => {
    const doc = "copy-deliverable" as never;
    const good = record(classBy((c) => c.standing === "released-content-"
      + "calendar" && c.owner === "copywriter" && c.level2 === "standing"));
    const ask = (r: object) => marketingStandingCovers({ artifact: doc,
      client: CLIENT, level: 2, today: TODAY, records: [r as never],
      waivedBy: ["released-content-calendar"] }).ok;
    expect(ask(good)).toBe(true);
    expect(ask({ ...good, owner: "copywriter" })).toBe(false);
    expect(ask({ ...good, states: {} })).toBe(false);
  });
});

describe("8. spent money counts", () => {
  const done = { id: uid(1), amount: "100.00", state: "done" as const };
  it("a carried-out action of 100.00 uses a budget of 100.00", () => {
    const r = marketingSpendCheck({ amount: "0.01", budget: "100.00",
      campaigns: [], actions: [done] });
    expect(r).toMatchObject({ ok: false, code: "above-budget",
      remaining: "0.00" });
  });
  it("a done action inside an enforced campaign is not counted twice", () => {
    const r = marketingSpendCheck({ amount: "40.00", budget: "100.00",
      campaigns: [{ id: uid(5), total: "60.00", totalEnforced: true }],
      actions: [{ ...done, campaign: uid(5) }] });
    expect(r).toMatchObject({ ok: true, committed: "60.00" });
  });
  it("spend entries of campaigns not enforced are counted", () => {
    const entry = (campaign: string, aed: string) => ({ client: CLIENT,
      period: "2026-12-01-31d", platform: "meta-ads", campaign,
        day: "2026-12-05",
      reported: { value: aed, currency: "AED" }, aed,
      rate: { aedPerUsd: "3.6725", date: "2026-12-05", source: "test" },
      readAt: "2026-12-06T00:00:00Z" });
    const r = marketingSpendCheck({ amount: "10.00", budget: "100.00",
      period: "2026-12-01-31d", campaigns: [{ id: uid(5), total: "20.00",
        totalEnforced: true }], actions: [],
      entries: [entry(uid(5), "15.00"), entry(uid(6), "30.00")] } as never);
    expect(r).toMatchObject({ ok: true, committed: "50.00" });
    const other = marketingSpendCheck({ amount: "10.00", budget: "100.00",
      period: "2026-11-01-30d", campaigns: [], actions: [],
      entries: [entry(uid(6), "30.00")] } as never);
    expect(other).toMatchObject({ ok: false, code: "invalid-request" });
  });
  it("a done action whose campaign has entries is not counted twice", () => {
    const e = { client: CLIENT, period: "2026-12-01-31d", platform: "meta-ads",
      campaign: uid(6), day: "2026-12-05", reported: { value: "30.00",
        currency: "AED" }, aed: "30.00", rate: { aedPerUsd: "3.6725",
        date: "2026-12-05", source: "test" },
      readAt: "2026-12-06T00:00:00Z" };
    const r = marketingSpendCheck({ amount: "10.00", budget: "100.00",
      period: "2026-12-01-31d", campaigns: [], entries: [e] as never,
      actions: [{ ...done, amount: "30.00", campaign: uid(6) }] });
    expect(r).toMatchObject({ ok: true, committed: "30.00" });
  });
});

describe("10 and 11. holds, data faults and required facts", () => {
  it("a platform hold applies to a paid action", () => {
    const d = marketingDecideAction(request(paid(),
      { holds: ["instagram"] }));
    expect(codeOf(d)).toBe("platform-hold");
  });
  it("a hard class whose cell says alone is a data fault", () => {
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "public"
      && x.inProduct)! as { level2: string };
    const was = c.level2;
    c.level2 = "alone";
    try {
      const k = request(pub());
      expect(codeOf(marketingDecideAction({ ...k, action: (c as unknown as
        { id: never }).id, agent: (c as unknown as { owner: never })
        .owner })))
        .toBe("policy-fault");
    } finally { c.level2 = was; }
  });
  it.each(["arabic", "holds"])("absent %s on a public or paid action "
    + "is invalid", (key) => {
    for (const c of [pub(), paid()]) {
      const r = { ...request(c) } as Record<string, unknown>;
      delete r[key];
      expect(codeOf(marketingDecideAction(r as MarketingActionRequest)))
        .toBe("invalid-request");
    }
  });
});

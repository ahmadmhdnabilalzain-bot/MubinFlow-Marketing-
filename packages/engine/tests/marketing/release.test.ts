import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_STANDING_RELEASES,
} from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingAgentId,
  MarketingStandingRelease,
  MarketingStandingReleaseId,
} from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionRequest } from "../../src/marketing/release";
import {
  MARKETING_ITEM_WORDS,
  MARKETING_PLATFORM_WORDS,
  marketingKindStates,
} from "../../src/marketing/standing-cover";
import { record as kitRecord, spendFacts } from "./outward-kit";

type Class = {
  id: MarketingActionClassId; owner: string; kind: string;
  level0: string; level1: string; level2: string;
  standing: MarketingStandingReleaseId | null;
};
const classes: readonly Class[] = MARKETING_ACTION_CLASSES;
const lacking = (c: Class) => (c.kind === "public" || c.kind === "paid")
  && (!marketingKindStates(c.standing, MARKETING_PLATFORM_WORDS)
    || !marketingKindStates(c.standing, MARKETING_ITEM_WORDS));
const cls = (pred: (c: Class) => boolean) => classes.find(pred)!;
const TODAY = "2026-12-20";
const CLIENT = "test-client";
const kindOwner = (c: Class) => MARKETING_STANDING_RELEASES
  .find((k) => k.id === c.standing)?.owner;
const ag = (c: Class) => (c.owner === "all" ? "copywriter" : c.owner) as
  MarketingAgentId;
const stranger = (c: Class) =>
  (c.owner === "account-manager" ? "copywriter" : "account-manager") as
  MarketingAgentId;

const standingClass = () => cls((c) => c.kind === "paid"
  && c.level2 === "standing");
const record = (c: Class, over: object = {}) => kitRecord(c as never, over);
const used = (r?: MarketingStandingRelease) => r === undefined ? {} : {
  usage: { record: r.id, client: r.client,
    period: `${TODAY.slice(0, 7)}-01-31d`,
    amountSpent: "0.00", actionsPerDay: [] } };
const req = (c: Class, over: Partial<MarketingActionRequest> = {}) => ({
  action: c.id, agent: ag(c), client: CLIENT, level: 2 as const,
  today: TODAY, flags: [], amount: "50.00", replies: "agents" as const,
  totalEnforced: true, platform: "instagram" as const, item: "slot-1",
  ...(c.kind === "public" || c.kind === "paid"
    ? { arabic: false, holds: [] } : {}),
  ...(c.kind === "paid" ? { spend: spendFacts() } : {}),
  ...used(over.record), ...over,
}) as MarketingActionRequest;
const code = (r: ReturnType<typeof marketingDecideAction>) =>
  (r.ok ? "ok" : r.code);

describe("rule 1: the owner", () => {
  const c = cls((x) => x.level2 === "alone" && x.owner !== "all"
    && x.kind !== "protective");
  it("allows the owner", () => {
    expect(marketingDecideAction(req(c))).toEqual({ ok: true,
      basis: "alone" });
  });
  it("refuses another agent", () => {
    const r = req(c, { agent: stranger(c) });
    expect(code(marketingDecideAction(r))).toBe("not-owner");
  });
  it("an owner of all lets any agent through to the cell", () => {
    const a = cls((x) => x.owner === "all" && x.level2 === "alone");
    const r = marketingDecideAction(req(a, { agent: "web-developer" }));
    expect(r.ok).toBe(true);
  });
  it("refuses a protective action by another role", () => {
    const p = cls((x) => x.kind === "protective" && x.owner !== "all");
    expect(code(marketingDecideAction(req(p,
      { agent: stranger(p) })))).toBe("not-owner");
  });
});

describe("rule 2: protective", () => {
  const p = cls((x) => x.kind === "protective");
  it.each([0, 1, 2] as const)("is allowed at level %i", (level) => {
    expect(marketingDecideAction(req(p, { level }))).toEqual({ ok: true,
      basis: "protective" });
  });
  it("is allowed with a flag", () => {
    const r = req(p, { flags: ["spend-above-a-limit"] });
    expect(marketingDecideAction(r)).toEqual({ ok: true,
      basis: "protective" });
  });
});

describe("rule 3: flags", () => {
  const c = cls((x) => x.level2 === "alone" && x.owner !== "all"
    && x.kind !== "protective");
  it("sends an action that would be alone to a person", () => {
    const r = marketingDecideAction(req(c,
      { flags: ["reply-to-complaint-or-regulated-question"] }));
    expect(code(r)).toBe("flagged");
  });
  it("sends a standing action to a person", () => {
    const s = standingClass();
    const r = marketingDecideAction(req(s, { record: record(s),
      flags: ["spend-above-a-limit"] }));
    expect(code(r)).toBe("flagged");
  });
});

describe("rule 4: the cell", () => {
  it("level 0 and a person cell are a person", () => {
    const c = cls((x) => x.level1 === "person" && x.kind !== "protective"
      && x.owner !== "all");
    expect(code(marketingDecideAction(req(c, { level: 1 }))))
      .toBe("needs-person");
  });
  it("a standing cell with no record is refused", () => {
    expect(code(marketingDecideAction(req(standingClass()))))
      .toBe("no-record");
  });
  it("a standing cell with a fitting record is allowed", () => {
    const s = standingClass();
    expect(marketingDecideAction(req(s, { record: record(s) }))).toEqual({
      ok: true, basis: "standing" });
  });
  it("a level-1 standing cell works at level 1", () => {
    const s = cls((x) => x.level1 === "standing");
    const r = req(s, { level: 1, record: record(s, { level: 1 }) });
    expect(marketingDecideAction(r).ok).toBe(true);
  });
  it("level 0 asks a person for a paid action", () => {
    const s = standingClass();
    expect(code(marketingDecideAction(req(s, { level: 0,
      record: record(s) })))).toBe("needs-person");
  });
});

describe("rule 5: the record", () => {
  const s = standingClass();
  const other = cls((x) => x.standing !== null && x.id !== s.id
    && x.standing !== s.standing);
  const bad = (over: object, c: Class = s) =>
    code(marketingDecideAction(req(c, { record: record(c, over) })));
  it("refuses another kind", () => {
    expect(bad({ kind: other.standing })).toBe("record-wrong-kind");
  });
  it("refuses another client's record", () => {
    expect(bad({ client: "other-client" })).toBe("record-wrong-client");
  });
  it("refuses a record whose owner is not its kind's, at the door", () => {
    expect(bad({ owner: stranger(s) })).toBe("invalid-request");
  });
  it.each(["ended", "revoked"])("refuses a %s record", (status) => {
    expect(bad({ status })).toBe("record-not-active");
  });
  it("refuses a record before its start and after its end", () => {
    expect(bad({ start: "2026-12-21", end: "2027-01-21" }))
      .toBe("record-out-of-dates");
    expect(bad({ start: "2026-01-01", end: "2026-12-19",
      releasedOn: "2025-12-31" }))
      .toBe("record-out-of-dates");
  });
  it("accepts the first and the last day", () => {
    expect(bad({ start: TODAY })).toBe("ok");
    expect(bad({ end: TODAY })).toBe("ok");
  });
  it("refuses a level-2 record used at a level-1 client", () => {
    const c = cls((x) => x.level1 === "standing");
    const rec = record(c, { level: 2 });
    expect(code(marketingDecideAction(req(c, { level: 1, record: rec }))))
      .toBe("record-level-too-high");
    expect(code(marketingDecideAction(req(c, { level: 1,
      record: record(c, { level: 1 }) })))).toBe("ok");
  });
  it("accepts an amount within the caps", () => {
    const rec = record(s);
    const at = (amount: string) => code(marketingDecideAction(
      req(s, { record: rec, amount })));
    expect(at("100.00")).toBe("ok");
    expect(at("0.00")).toBe("ok");
  });
  it("refuses a paid action with no amount when the record has a cap", () => {
    const { amount: _a, ...bare } = req(s, { record: record(s) });
    expect(code(marketingDecideAction(bare as MarketingActionRequest)))
      .toBe("amount-missing");
    const noCaps = record(s, { limits: undefined });
    expect(code(marketingDecideAction({ ...bare, record: noCaps } as
      MarketingActionRequest))).toBe("no-budget-limit");
  });
  it("refuses an amount above a cap with the spend code", () => {
    const rec = record(s);
    const r = marketingDecideAction(req(s, { record: rec,
      amount: "100.01" }));
    expect(code(r)).toBe("spend-above-limit");
    const rec2 = record(s, { limits: { budgetCap: "50.00" } });
    expect(code(marketingDecideAction(req(s, { record: rec2,
      amount: "50.01" })))).toBe("spend-above-limit");
  });
  it("a record without caps accepts any amount, but not for paid", () => {
    const n = cls((x) => x.kind !== "paid" && x.level2 === "standing"
      && x.owner !== "all");
    const at = (c: Class) => code(marketingDecideAction(req(c, {
      record: record(c, { limits: undefined }), amount: "999999.00" })));
    expect(at(n)).toBe("ok");
    expect(at(s)).toBe("no-budget-limit");
  });
});

describe("invalid requests", () => {
  const c = standingClass();
  const good = () => req(c, { record: record(c) });
  it.each([
    ["an amount with no cents", { amount: "1000" }],
    ["an amount that is text", { amount: "abc" }],
    ["a negative amount", { amount: "-5.00" }],
    ["level 3", { level: 3 }],
    ["level -1", { level: -1 }],
    ["a level as text", { level: "2" }],
    ["flags missing", { flags: undefined }],
    ["flags that are not never-ids", { flags: ["whatever"] }],
    ["flags as text", { flags: "spend-above-a-limit" }],
    ["today missing", { today: undefined }],
    ["today malformed", { today: "20 Dec 2026" }],
    ["a record with a malformed cap", { record: record(c,
      { limits: { perActionCap: "1000" } }) }],
    ["a record with a malformed date", { record: record(c,
      { end: "soon" }) }],
    ["an agent that is not one", { agent: "nobody" }],
    ["no client", { client: "" }],
  ])("refuses %s and does not throw", (_n, over) => {
    const r = marketingDecideAction({ ...good(), ...over } as never);
    expect(code(r)).toBe("invalid-request");
  });
  it.each([null, undefined, 5, "x", []])("refuses %s", (v) => {
    expect(code(marketingDecideAction(v as never))).toBe("invalid-request");
  });
});

describe("every class, every level, its owner", () => {
  it("the decision equals the class's cell", () => {
    for (const c of classes) {
      for (const level of [0, 1, 2] as const) {
        if (!(c as { inProduct?: boolean }).inProduct) {
          expect(code(marketingDecideAction(req(c, { level }))))
            .toBe("not-in-product");
          continue;
        }
        const cell = [c.level0, c.level1, c.level2][level];
        const fit = c.standing === null ? undefined
          : record(c, { level: MARKETING_STANDING_RELEASES.find(
            (k) => k.id === c.standing)!.fromLevel });
        const withRec = marketingDecideAction(req(c, fit === undefined
          ? { level } : { level, record: fit }));
        const bare = marketingDecideAction(req(c, { level }));
        if (c.kind === "protective") {
          expect(withRec).toEqual({ ok: true, basis: "protective" });
        } else if (cell === "alone") {
          expect(withRec).toEqual({ ok: true, basis: "alone" });
          expect(bare).toEqual({ ok: true, basis: "alone" });
        } else if (cell === "person") {
          expect(code(withRec), c.id).toBe("needs-person");
          expect(code(bare)).toBe("needs-person");
        } else if (lacking(c)) {
          expect(code(bare), c.id).toBe("policy-fault");
          expect(code(withRec), c.id).toBe("policy-fault");
        } else {
          expect(code(bare)).toBe("no-record");
          expect(code(withRec), c.id + level).toBe("ok");
        }
      }
    }
  });
});

describe("unknown class", () => {
  it("is refused", () => {
    const r = marketingDecideAction({ ...req(standingClass()),
      action: "nope" as never });
    expect(code(r)).toBe("unknown-class");
  });
});

describe("shown-to-client", () => {
  const c = () => cls((x) => x.kind === "shown-to-client");
  const req = (level: 0 | 1 | 2, flags: string[] = []) => ({
    action: c().id, agent: ag(c()), client: CLIENT, level,
    today: TODAY, flags,
  }) as MarketingActionRequest;
  it("is alone at every level, with no record", () => {
    for (const level of [0, 1, 2] as const) {
      expect(marketingDecideAction(req(level)))
        .toEqual({ ok: true, basis: "alone" });
    }
  });
  it("still goes to a person when a never-automatic flag is raised", () => {
    const d = marketingDecideAction(req(1, ["spend-above-a-limit"]));
    expect(d.ok).toBe(false);
  });
  it("is another role's when the agent does not own it", () => {
    const d = marketingDecideAction({ ...req(1), agent: stranger(c()) });
    expect(d.ok).toBe(false);
  });
});

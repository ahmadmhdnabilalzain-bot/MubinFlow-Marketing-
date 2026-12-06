import { describe, expect, it } from "vitest";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import type {
  MarketingActionClassId,
  MarketingAgentId,
  MarketingStandingRelease,
  MarketingStandingReleaseId,
} from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionRequest } from "../../src/marketing/release";

type Class = {
  id: MarketingActionClassId; owner: string; kind: string;
  level0: string; level1: string; level2: string;
  standing: MarketingStandingReleaseId | null;
};
const classes: readonly Class[] = MARKETING_ACTION_CLASSES;
const cls = (pred: (c: Class) => boolean) => classes.find(pred)!;
const TODAY = "2026-12-20";
const CLIENT = "Test Client";
const ag = (c: Class) => (c.owner === "all" ? "copywriter" : c.owner) as
  MarketingAgentId;
const stranger = (c: Class) =>
  (c.owner === "account-manager" ? "copywriter" : "account-manager") as
  MarketingAgentId;

const standingClass = () => cls((c) => c.kind === "paid"
  && c.level2 === "standing");
const record = (c: Class, over: object = {}): MarketingStandingRelease => ({
  id: "r1", kind: c.standing, client: CLIENT, owner: ag(c), states: {},
  level: 2, start: "2026-12-01", end: "2027-06-01", status: "active",
  releasedBy: { name: "Layla", role: "Director" }, releasedOn: "2026-11-30",
  limits: { perActionCap: "100.00", budgetCap: "1000.00" }, ...over,
}) as MarketingStandingRelease;
const req = (c: Class, over: Partial<MarketingActionRequest> = {}) => ({
  action: c.id, agent: ag(c), client: CLIENT, level: 2 as const,
  today: TODAY, flags: [], ...over,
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
    expect(bad({ client: "Other" })).toBe("record-wrong-client");
  });
  it("refuses another agent's record", () => {
    expect(bad({ owner: stranger(s) })).toBe("record-wrong-owner");
  });
  it.each(["ended", "revoked"])("refuses a %s record", (status) => {
    expect(bad({ status })).toBe("record-not-active");
  });
  it("refuses a record before its start and after its end", () => {
    expect(bad({ start: "2026-12-21", end: "2027-01-21" }))
      .toBe("record-out-of-dates");
    expect(bad({ start: "2026-01-01", end: "2026-12-19" }))
      .toBe("record-out-of-dates");
  });
  it("accepts the first and the last day", () => {
    expect(bad({ start: TODAY })).toBe("ok");
    expect(bad({ end: TODAY })).toBe("ok");
  });
  it("refuses a record above the client's level", () => {
    const r = req(s, { level: 1, record: record(s, { level: 2 }) });
    expect(code(marketingDecideAction(r))).not.toBe("ok");
  });
  it("accepts an amount within the caps and none at all", () => {
    const rec = record(s);
    const at = (amount?: string) => code(marketingDecideAction(
      req(s, amount === undefined ? { record: rec }
        : { record: rec, amount })));
    expect(at("100.00")).toBe("ok");
    expect(at()).toBe("ok");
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
  it("a record without caps accepts any amount", () => {
    const rec = record(s, { limits: undefined });
    expect(code(marketingDecideAction(req(s, { record: rec,
      amount: "999999.00" })))).toBe("ok");
  });
});

describe("unknown class", () => {
  it("is refused", () => {
    const r = marketingDecideAction({ ...req(standingClass()),
      action: "nope" as never });
    expect(code(r)).toBe("unknown-class");
  });
});

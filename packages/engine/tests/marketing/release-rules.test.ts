import { describe, expect, it } from "vitest";
import { MARKETING_NEVER } from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingDecideAction } from "../../src/marketing/release";
import type { MarketingActionDecision } from "../../src/marketing/release";
import {
  classBy, classes, codeOf, record, request, TODAY, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const never = (p: string) =>
  MARKETING_NEVER.find((n) => n.person === p)!.id as MarketingNeverId;
const decide = (c: Class, over = {}) =>
  marketingDecideAction(request(c, over));
const persons = (d: MarketingActionDecision) =>
  d.ok ? [] : d.persons;
const pub = () => classBy((c) => c.kind === "public"
  && c.level2 === "standing" && !/reply/.test(c.id));
const paid = () => classBy((c) => c.kind === "paid"
  && c.level2 === "standing" && c.owner !== "all");
const reply = () => classBy((c) => /reply/.test(c.id)
  && c.level2 === "standing");

describe("a class not in the product", () => {
  it("is refused outright with its own code", () => {
    const c = classes.find((x) => !x.inProduct)!;
    expect(codeOf(decide(c))).toBe("not-in-product");
    expect(codeOf(decide(c, { level: 0 }))).toBe("not-in-product");
  });
});
describe("flags", () => {
  it("a no-one flag refuses outright, with no person named", () => {
    const d = decide(pub(), { flags: [never("no-one")] });
    expect(codeOf(d)).toBe("never-automatic");
    expect(persons(d)).toBeUndefined();
  });
  it("a no-one flag among others still refuses outright", () => {
    const d = decide(pub(), { flags: [never("client"), never("no-one")] });
    expect(codeOf(d)).toBe("never-automatic");
  });
  it("another flag needs the never item's person", () => {
    for (const p of ["client", "operator"]) {
      const d = decide(pub(), { flags: [never(p)] });
      expect(codeOf(d)).toBe("flagged");
      expect(persons(d)).toEqual([p]);
      expect(d.ok === false && d.source).toBe("never");
    }
  });
  it("two flags of two kinds name both", () => {
    const d = decide(pub(), { flags: [never("client"), never("operator")] });
    expect(persons(d)).toEqual(["client", "operator"]);
  });
  it("a flag beats an alone cell", () => {
    const c = classBy((x) => x.level2 === "alone" && x.kind === "internal"
      && x.owner !== "all");
    expect(codeOf(decide(c, { flags: [never("client")] }))).toBe("flagged");
  });
});

describe("platform holds", () => {
  it("send a public action to a person, naming the class's person", () => {
    const c = pub();
    const d = decide(c, { holds: ["instagram"] });
    expect(codeOf(d)).toBe("platform-hold");
    expect(persons(d)).toEqual([c.person ?? "client"]);
    expect(d.ok === false && d.source).toBe("platform");
  });
  it("another platform's hold does not matter", () => {
    expect(codeOf(decide(pub(), { holds: ["tiktok"] }))).toBe("ok");
  });
  it("a hold comes after the no-one flag", () => {
    const d = decide(pub(), { holds: ["instagram"],
      flags: [never("no-one")] });
    expect(codeOf(d)).toBe("never-automatic");
  });
});

describe("the replies setting", () => {
  it.each([["client"], [null], [undefined]])(
    "refuses a reply class while replies is %s", (replies) => {
      const d = decide(reply(), { replies });
      expect(codeOf(d)).toBe("replies-not-agents");
      expect(persons(d)).toBeUndefined();
    });
  it("lets a reply class through the cell when the agents reply", () => {
    expect(codeOf(decide(reply(), { replies: "agents" }))).toBe("ok");
  });
  it("does not touch a class that is no reply", () => {
    expect(codeOf(decide(pub(), { replies: "client" }))).toBe("ok");
  });
});

describe("the Arabic check", () => {
  const ar = { arabic: true };
  it("asks the client for public and paid pieces with Arabic", () => {
    for (const c of [pub(), paid()]) {
      const d = decide(c, ar);
      expect(codeOf(d)).toBe("arabic-check");
      expect(persons(d)).toEqual(["client"]);
    }
  });
  it("holds even at level 2 with a fitting standing release", () => {
    const c = pub();
    expect(codeOf(decide(c, { ...ar, level: 2,
      record: record(c) }))).toBe("arabic-check");
  });
  it("is off when the setting is off", () => {
    expect(codeOf(decide(pub(), { ...ar, arabicCheck: false }))).toBe("ok");
  });
  it("is met when a client release already names the piece", () => {
    expect(codeOf(decide(pub(), { ...ar, clientReleasedPiece: true })))
      .toBe("ok");
  });
  it("does not apply to a piece with no Arabic", () => {
    expect(codeOf(decide(pub(), { arabic: false }))).toBe("ok");
  });
  it("is on when the setting is not given", () => {
    expect(codeOf(decide(pub(), ar))).toBe("arabic-check");
  });
});

describe("the attention hold", () => {
  const held = { attentionHold: true };
  it("asks the client for public and paid pieces the viewer holds", () => {
    for (const c of [pub(), paid()]) {
      const d = decide(c, held);
      expect(codeOf(d)).toBe("attention-hold");
      expect(persons(d)).toEqual(["client"]);
    }
  });
  it("holds even at level 2 with a fitting standing release", () => {
    const c = pub();
    expect(codeOf(decide(c, { ...held, level: 2, record: record(c) })))
      .toBe("attention-hold");
  });
  it("is not lifted by the Arabic check being off or met", () => {
    expect(codeOf(decide(pub(), { ...held, arabic: true,
      arabicCheck: false, clientReleasedPiece: true })))
      .toBe("attention-hold");
  });
  it("does not apply when the viewer holds nothing", () => {
    expect(codeOf(decide(pub(), { attentionHold: false }))).toBe("ok");
    expect(codeOf(decide(pub(), {}))).toBe("ok");
  });
});

describe("the unenforced total", () => {
  it("asks a person for a paid standing action", () => {
    const c = paid();
    for (const totalEnforced of [false, undefined]) {
      expect(codeOf(decide(c, { totalEnforced })))
        .toBe("total-not-enforced");
    }
  });
});

describe("platform and item of the record", () => {
  const c = pub();
  const rec = (states: object) => record(c, { states:
    { ...record(c).states, ...states } });
  const go = (states: object, over = {}, k: Class = c) =>
    codeOf(decide(k, { record: k === c ? rec(states) : record(k, { states:
      { ...record(k).states, ...states } }), ...over }));
  it("accepts a platform and an item it states", () => {
    expect(go({ platforms: "Instagram, TikTok", slots: "slot-1; slot-2" }))
      .toBe("ok");
  });
  it("refuses a record that states no platform or no item", () => {
    expect(go({ platforms: " , " })).toBe("record-states-nothing");
    expect(go({ slots: ";" })).toBe("record-states-nothing");
  });
  it("a kind of class that is not outward may state none", () => {
    const n = classBy((x) => x.kind === "internal" && x.level2 === "standing"
      && x.standing === "released-content-calendar" && x.owner !== "all");
    expect(go({ platforms: " , ", slots: " , " }, {}, n)).toBe("ok");
    expect(go({ platforms: "tiktok" }, {}, n)).toBe("record-wrong-platform");
  });
  it("refuses a platform it does not state", () => {
    expect(go({ platforms: "tiktok" })).toBe("record-wrong-platform");
    expect(go({ platforms: "instagram" }, { platform: undefined }))
      .toBe("record-wrong-platform");
  });
  it("refuses an item it does not state", () => {
    expect(go({ slots: "slot-2" })).toBe("record-wrong-item");
    expect(go({ slots: "slot-1" }, { item: undefined }))
      .toBe("record-wrong-item");
  });
});

describe("limits and usage", () => {
  const c = paid();
  const rec = record(c);
  const go = (u: object, amount = "50.00", r = rec) => codeOf(decide(c,
    { record: r, amount, usage: usage(r, u) }));
  it("amount plus spent must stay within the budget limit", () => {
    expect(go({ amountSpent: "950.00" })).toBe("ok");
    expect(go({ amountSpent: "950.01" })).toBe("spend-above-limit");
    expect(go({ amountSpent: "1000.00" }, "0.00")).toBe("ok");
  });
  it("the amount alone must stay within the limit per action", () => {
    expect(go({}, "100.00")).toBe("ok");
    expect(go({}, "100.01")).toBe("spend-above-limit");
  });
  it("counts today's actions against the daily limit", () => {
    const r = record(c, { limits: { budgetCap: "1000.00", perDay: 2 } });
    const day = (count: number) => ({ actionsPerDay: [
      { day: TODAY, count }, { day: "2026-12-19", count: 9 }] });
    expect(go(day(1), "10.00", r)).toBe("ok");
    expect(go(day(2), "10.00", r)).toBe("daily-limit");
  });
  it("refuses a paid class with no budget limit", () => {
    const r = record(c, { limits: { perActionCap: "100.00" } });
    expect(go({}, "10.00", r)).toBe("no-budget-limit");
  });
  it("refuses missing, foreign and stale usage", () => {
    const base = request(c);
    const { usage: _u, ...bare } = base;
    expect(codeOf(marketingDecideAction(bare))).toBe("usage-missing");
    expect(go({ record: "other" })).toBe("usage-wrong-record");
    expect(go({ period: "2026-11-01-30d" })).toBe("usage-wrong-period");
  });
});

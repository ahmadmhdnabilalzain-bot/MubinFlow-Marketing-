import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_NEVER,
  MARKETING_STANDING_RELEASES,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingDecideAction, MARKETING_REPLY_CLASS_IDS }
  from "../../src/marketing/release";
import {
  marketingMayCarryOut,
  marketingMayCarryOutBatch,
} from "../../src/marketing/carry-out";
import type { MarketingCarryInput } from "../../src/marketing/carry-out";
import { marketingRecordFits, marketingStandingCovers }
  from "../../src/marketing/standing-cover";
import { marketingDue } from "../../src/marketing/due";
import { marketingFils, marketingMoneyOf } from "../../src/marketing/spend";
import {
  action, classBy, CLIENT, codeOf, operatorRelease, record, release,
  request, spendFacts, TODAY, uid, usage,
} from "./outward-kit";
import type { Class } from "./outward-kit";

const paid = () => classBy((c) => c.kind === "paid"
  && c.level1 === "person" && c.standing === "released-paid-plan");
const pub = () => classBy((c) => c.kind === "public"
  && c.level2 === "standing" && !/reply/.test(c.id));
const flagOf = (p: string) => MARKETING_NEVER.find((n) => n.person === p)!
  .id as MarketingNeverId;

function carry(c: Class, facts: object = {}, over: Partial<MarketingCarryInput>
  = {}, own: object = {}): MarketingCarryInput {
  const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
    item: _i, arabic: _r, amount: _m, ...rest } = request(c, { level: 1,
    ...facts });
  return { action: action(c, own), facts: rest as never, flags: [],
    releases: [], ...over };
}

describe("1. spend facts are parsed on every path", () => {
  const c = paid();
  it.each([null, 0, {}, "x", { actions: 5 }, { budget: "1" }, false])(
    "carry-out with spend %j and a client release is invalid", (spend) => {
      const i = carry(c, {}, { releases: [release()] });
      const r = marketingMayCarryOut({ ...i, facts: { ...i.facts,
        spend } as never });
      expect(r).toMatchObject({ ok: false, code: "invalid-request" });
    });
  it.each([null, 0, {}, "x"])("decide with spend %j is invalid", (spend) => {
    const r = marketingDecideAction({ ...request(c), spend } as never);
    expect(codeOf(r)).toBe("invalid-request");
  });
  it("a batch with bad spend facts is refused whole", () => {
    const i = carry(c, {}, { releases: [release()] });
    for (const spend of [null, 0, {}, "x"]) {
      expect(marketingMayCarryOutBatch({ items: [i], usage: [],
        spend } as never)).toMatchObject({ ok: false,
        code: "invalid-request" });
    }
  });
  it("due: a paid action needs spend facts that pass their schema", () => {
    const a = action(c, { dueAt: "2026-12-20T08:00:00Z" });
    const base = { now: "2026-12-20T10:00:00Z", today: "2026-12-20",
      actions: [a], lastServed: [], shared: [], daily: [], connections: [] };
    for (const spend of [undefined, null, 0, {}, "x"]) {
      const r = marketingDue({ ...base, ...(spend === undefined ? {}
        : { spend }) } as never);
      expect(r).toMatchObject({ ok: false, code: "invalid-request" });
    }
  });
});

describe("3. an unenforced total always adds the client", () => {
  it("whatever the cell, even if the class's person is the operator", () => {
    const c = classes_person(paid(), "operator");
    try {
      const d = marketingDecideAction(request(c, { level: 1,
        totalEnforced: false }));
      expect(d.ok === false && [...d.persons!].sort())
        .toEqual(["client", "operator"]);
      const i = carry(c, { totalEnforced: false }, { releases: [
        operatorRelease()] });
      expect(marketingMayCarryOut(i).ok).toBe(false);
      const both = carry(c, { totalEnforced: false }, { releases: [
        operatorRelease(), release({ id: uid(4) })] });
      expect(marketingMayCarryOut(both).ok).toBe(true);
    } finally { classes_person(c, null, true); }
  });
});
const saved = new Map<string, string | null>();
function classes_person(c: Class, person: string | null, restore = false):
  Class {
  const real = MARKETING_ACTION_CLASSES.find((x) => x.id === c.id) as
    unknown as { person: string | null };
  if (restore) real.person = saved.get(c.id) ?? null;
  else { saved.set(c.id, real.person); real.person = person; }
  return c;
}

describe("4. helpers do not trust their callers", () => {
  const c = pub();
  const fit = (over: object) => marketingRecordFits({ cls: c, client: CLIENT,
    level: 2, today: TODAY, record: record(c), usage: usage(record(c)),
    platform: "instagram", item: "slot-1", ...over } as never);
  it.each([
    ["a timestamp as today", { today: "2026-12-20T10:00:00" }],
    ["an amount of abc", { amount: "abc" }],
    ["a negative amount", { amount: "-5.00" }],
    ["level 7", { level: 7 }],
    ["level as text", { level: "2" }],
    ["a client that is no slug", { client: "Test Client" }],
  ])("fits refuses %s", (_n, over) => {
    expect(fit(over)).toMatchObject({ ok: false, code: "invalid-request" });
  });
  it("fits is null for a good input", () => {
    expect(fit({})).toBeNull();
  });
  it("covers refuses level 3 and '2' and a bad date", () => {
    const base = { artifact: "copy-deliverable", client: CLIENT, level: 2,
      today: TODAY, records: [] };
    for (const over of [{ level: 3 }, { level: "2" }, { today: "soon" },
      { artifact: "nope" }, { records: 5 }]) {
      expect(marketingStandingCovers({ ...base, ...over } as never))
        .toMatchObject({ ok: false, code: "invalid-request" });
    }
  });
  it("fils and dirhams are refused, not NaN", () => {
    for (const v of ["abc", "-5.00", "5", 12, null, undefined, "1.234"]) {
      expect(marketingFils(v)).toBeNull();
    }
    expect(marketingFils("5.00")).toBe(500);
    for (const v of [-1, 1.5, NaN, "3", 1e15, Infinity]) {
      expect(marketingMoneyOf(v)).toBeNull();
    }
    expect(marketingMoneyOf(7)).toBe("0.07");
  });
});

describe("5. a bad date refuses the whole batch", () => {
  it("a release date, a flag date, today", () => {
    const c = pub();
    const ok = carry(c);
    const bads = [carry(c, {}, { releases: [release({ at: "x" })] }),
      carry(c, {}, { flags: [{ id: flagOf("client"), raisedAt: "x" }] }),
      carry(c, { today: "x" })];
    for (const b of bads) {
      expect(marketingMayCarryOutBatch({ items: [ok, b] as never,
        usage: [] })).toMatchObject({ ok: false, code: "invalid-request" });
    }
  });
});

describe("6. kinds that state no platform or no item", () => {
  const kind = MARKETING_STANDING_RELEASES.find((k) =>
    k.id === "released-content-calendar") as unknown as
    { mustState: string[] };
  const strip = (word: string, run: () => void) => {
    const was = [...kind.mustState];
    kind.mustState = was.filter((w) => w !== word);
    try { run(); } finally { kind.mustState = was; }
  };
  it.each(["platforms", "slots"])("a public action is a policy fault "
    + "without %s", (word) => {
    strip(word, () => {
      const c = pub();
      expect(codeOf(marketingDecideAction(request(c)))).toBe("policy-fault");
      const i = carry(c, { level: 2 }, { releases: [release()] });
      expect(marketingMayCarryOut(i)).toMatchObject({ ok: false,
        code: "policy-fault" });
    });
  });
  it("the budget kinds are a fault for paid once stripped of a word", () => {
    for (const id of ["budget-and-bid-limits", "budget-move-limits"]) {
      const k = MARKETING_STANDING_RELEASES.find((x) => x.id === id) as
        unknown as { mustState: string[] };
      const was = [...k.mustState];
      k.mustState = was.filter((w) => w !== "campaigns");
      try {
        const c = classBy((x) => x.kind === "paid" && x.standing === id
          && x.level2 === "standing");
        expect(codeOf(marketingDecideAction(request(c))))
          .toBe("policy-fault");
      } finally { k.mustState = was; }
    }
  });
  it("with the real data no in-product public or paid class is a fault",
    () => {
      for (const c of MARKETING_ACTION_CLASSES) {
        if (!c.inProduct || (c.kind !== "public" && c.kind !== "paid")) {
          continue;
        }
        for (const level of [0, 1, 2] as const) {
          const cls = c as unknown as Class;
          const r = marketingDecideAction(request(cls, { level,
            ...(c.standing === null ? {} : { record: record(cls, {
              level: MARKETING_STANDING_RELEASES.find((k) =>
                k.id === c.standing)!.fromLevel }) }) }));
          expect(codeOf(r), c.id).not.toBe("policy-fault");
        }
      }
    });
  it("sent-to-people and live-change keep today's behaviour", () => {
    for (const kd of ["sent-to-people", "live-change"]) {
      const c = classBy((x) => x.kind === kd && x.level2 === "standing"
        && !/reply|moderate/.test(x.id));
      expect(codeOf(marketingDecideAction(request(c)))).not.toBe(
        "policy-fault");
    }
  });
});

describe("10. the reply classes", () => {
  const pattern = MARKETING_ACTION_CLASSES.filter((c) =>
    (c.kind === "public" || c.kind === "live-change")
    && /reply|moderate/.test(c.id)).map((c) => c.id as string);
  it("every class matching the pattern is listed", () => {
    for (const id of pattern) expect(MARKETING_REPLY_CLASS_IDS).toContain(id);
  });
  it("every listed id exists", () => {
    const ids = MARKETING_ACTION_CLASSES.map((c) => c.id as string);
    for (const id of MARKETING_REPLY_CLASS_IDS) expect(ids).toContain(id);
  });
});

describe("11. the piece release is derived from the releases", () => {
  const c = pub();
  const piece = uid(77);
  const own = { carriesArabic: true, item: { type: "piece", id: piece } };
  const named = (over: object = {}) => release({ id: uid(5), actions: [
    { action: piece, payloadHash: "a".repeat(64) }], ...over });
  const rec = record(c, { states: { ...record(c).states, slots: piece } });
  const run = (releases: object[], facts: object = {}) =>
    marketingMayCarryOut(carry(c, { level: 2, record: rec, ...facts },
      { releases:
      releases as never }, own));
  it("a client's release naming the piece lets the decision through", () => {
    expect(run([named()])).toMatchObject({ ok: true, via: "decision" });
  });
  it.each([
    ["no release", []],
    ["a withdrawn one", [named({ withdrawnAt: "2026-12-20T09:30:00Z" })]],
    ["an operator's", [named({ by: { userId: "u", name: "O",
      role: "operator" }, personKind: "operator" })]],
    ["another client's", [named({ client: "other-client" })]],
    ["one naming another piece", [named({ actions: [{ action: uid(78),
      payloadHash: "a".repeat(64) }] })]],
  ])("%s does not", (_n, releases) => {
    expect(run(releases as object[])).toMatchObject({ ok: false });
  });
  it("the host's own flag no longer counts", () => {
    const r = run([], { clientReleasedPiece: true });
    expect(r).toMatchObject({ ok: false });
  });
});

describe("3c. a budget release is matched on platform and campaign", () => {
  const c = classBy((x) => x.kind === "paid"
    && x.standing === "budget-move-limits" && x.level2 === "standing");
  const camp = uid(60);
  const rec = (states: object) => record(c, { states: {
    ...record(c).states, campaigns: camp, ...states } });
  const ask = (states: object, own: object = {}) => marketingMayCarryOut(
    carry(c, { level: 2, record: rec(states) }, { releases: [] },
      { item: { type: "campaign", id: camp }, ...own }));
  it("the shrunk counterexample: platforms says tiktok, channels says "
    + "instagram", () => {
    const states = { platforms: "tiktok", channels: "instagram" };
    expect(codeOf(marketingDecideAction(request(c, { level: 2,
      record: rec(states), item: camp })))).toBe("record-wrong-platform");
    expect(ask(states)).toMatchObject({ ok: false });
  });
  it("is allowed only when platforms, channels and the campaign all name "
    + "the action's", () => {
    const good = { platforms: "instagram", channels: "instagram" };
    expect(ask(good)).toMatchObject({ ok: true, via: "decision" });
    expect(ask({ ...good, channels: "tiktok" }).ok).toBe(false);
    expect(ask({ ...good, platforms: "tiktok" }).ok).toBe(false);
    expect(ask({ ...good, campaigns: uid(61) }).ok).toBe(false);
  });
  it("a budget-and-bid-limits record: platform and campaign both", () => {
    const k = classBy((x) => x.kind === "paid"
      && x.standing === "budget-and-bid-limits" && x.level2 === "standing");
    const r = (states: object) => record(k, { states: {
      ...record(k).states, campaigns: camp, ...states } });
    const go = (states: object) => marketingMayCarryOut(carry(k,
      { level: 2, record: r(states) }, { releases: [] },
      { item: { type: "campaign", id: camp } }));
    expect(go({ platforms: "instagram" }).ok).toBe(true);
    expect(go({ platforms: "tiktok" }).ok).toBe(false);
    expect(go({ campaigns: uid(62) }).ok).toBe(false);
  });
});

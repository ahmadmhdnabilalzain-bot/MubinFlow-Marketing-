// The ads management order (LEDGER 4un): paid, it opens a machine; no
// payment, nothing starts; campaigns are built paused; the client signs
// in and approves the money before any start, and silence never does;
// the reminder and the 7-day question read the order through the same
// watch the scheduler joins (`combineWatches`).
import { describe, expect, it } from "vitest";
import { combineWatches } from "../../site-deploy/src";
import { DAY, H, orderWorld } from "../../site-deploy/tests/order-kit";
import { adsOrderWatch, fresh, markDone } from "../src/ads-core";
import { at, C, FORM, ORDER, own, rig, START, type Rig } from "./ads-kit";

const linkBoth = (r: Rig) => { r.st.linked = [own("meta"), own("tiktok")]; };
const starts = (r: Rig) => r.log.filter((l) => l.startsWith("start:"));
const state = async (r: Rig) => (await r.records.get<{ step: string;
  plan: { id: string; totalAed: number }; money?: unknown; held: object }>(
  "ads-order", `${C}/${ORDER}`))!;

/** Paid, linked, creatives approved by sign-in, built paused. */
async function toMoney(r: Rig) {
  await r.pay(); linkBoth(r);
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  return r.tick(at(1));
}

describe("a paid order opens the machine", () => {
  it("writes its record once; the start door says the payment", async () => {
    const r = rig();
    await r.pay(); await r.pay();
    expect(await r.msgs()).toEqual([]);
    const ran = await r.tick(START);
    expect(ran).toEqual([{ job: `ads-order:${ORDER}`, slot: "link",
      state: "waiting-client" }]);
  });
  it("asks for one link to each ticked platform, once", async () => {
    const r = rig();
    await r.pay(); await r.tick(START); await r.tick(at(1));
    const asked = (await r.msgs()).filter((m) => m.en.includes("one tap"));
    expect(asked).toHaveLength(1);
    expect(asked[0]!.en).toContain("/meta");
    expect(asked[0]!.en).toContain("/tiktok");
    expect(asked[0]!.en).not.toMatch(/password\s+is|enter your password/);
  });
  it("refuses an account that is not the client's", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [{ ...own("meta"), owned: false }, own("tiktok")];
    expect((await r.tick(START))[0]!.state).toBe("retrying");
    expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
  });
  it("holds an order with no form, by name", async () => {
    const r = rig({ form: undefined });
    await r.pay();
    expect(await r.tick(START)).toEqual([{ job: `ads-order:${ORDER}`,
      slot: "no ads form on the order", state: "held" }]);
  });
});

describe("nothing starts before payment", () => {
  it("runs no step and calls no door for an unpaid order", async () => {
    const r = rig();
    linkBoth(r);
    expect(await r.tick(START)).toEqual([]);
    expect(await r.tick(at(100))).toEqual([]);
    expect(r.log).toEqual([]);
    expect(r.st.shows).toBe(0);
  });
  it("starts nothing when the payment gate says no at the launch",
    async () => {
      const r = rig();
      await toMoney(r);
      r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
        totalAed: (await state(r)).plan.totalAed, at: at(3) });
      r.st.pay = false;
      await r.tick(at(4));
      expect(starts(r)).toEqual([]);
    });
});

describe("the plan is the client's own budget, shown at once", () => {
  it("never exceeds the monthly budget and is shown once", async () => {
    const r = rig();
    await r.pay(); linkBoth(r);
    await r.tick(START); await r.tick(at(1));
    const s = await state(r);
    expect(s.plan.totalAed).toBeLessThanOrEqual(FORM.adBudget.monthlyAed);
    expect(r.st.shows).toBe(1);
    expect(JSON.stringify(s.plan)).not.toMatch(/fee|price/i);
  });
});

describe("campaigns start paused; the client approves the money first",
  () => {
    it("builds paused and asks for the money, starting nothing",
      async () => {
        const r = rig();
        const ran = await toMoney(r);
        expect(r.log.filter((l) => l.startsWith("build"))).toEqual([
          "build:meta", "build:tiktok"]);
        expect(starts(r)).toEqual([]);
        expect(ran[0]).toMatchObject({ slot: "money",
          state: "waiting-client" });
        expect((await r.msgs()).some((m) => m.en.includes("paused")
          && m.en.includes("approve AED"))).toBe(true);
      });
    it("planted: a writer that starts on build is refused", async () => {
      const r = rig({ startsOnBuild: true });
      const ran = await toMoney(r);
      expect(ran[0]!.state).toBe("retrying");
      expect(starts(r)).toEqual([]);
    });
    it("a plan above the account's limit is refused, named", async () => {
      const r = rig({ limitAed: 100 });
      const ran = await toMoney(r);
      expect(ran[0]!.state).toBe("held");
      expect(starts(r)).toEqual([]);
      expect(JSON.stringify((await state(r)).held)).toContain("limit");
    });
    it("a platform with no writer yet is a named wait", async () => {
      const r = rig({ writes: ["meta"] });
      const ran = await toMoney(r);
      expect(ran[0]).toMatchObject({ slot: "build", state: "held" });
      expect(JSON.stringify((await state(r)).held)).toContain("no campaign");
    });
    it("starts every platform after the signed-in approval", async () => {
      const r = rig();
      await toMoney(r);
      const total = (await state(r)).plan.totalAed;
      r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
        totalAed: total, at: at(3) });
      const ran = await r.tick(at(4));
      expect(starts(r)).toEqual(["start:meta", "start:tiktok"]);
      expect(ran[0]).toMatchObject({ slot: "running", state: "done" });
      expect((await r.tick(at(5)))[0]!.slot).toBe("running");
      expect(starts(r)).toHaveLength(2);
      // client memory: the approved creatives are filed once, at the start
      const filed = (await r.records.get<{ pieces: { id: string;
        channel: string }[] }>("client-record", C))!.pieces;
      expect(filed.map((p) => p.id)).toEqual([`${ORDER}/cr-meta`,
        `${ORDER}/cr-tiktok`]);
      expect(filed.map((p) => p.channel)).toEqual(["meta", "tiktok"]);
    });
    it("counts no approval of another amount, plan, client or hour",
      async () => {
        const r = rig();
        await toMoney(r);
        const total = (await state(r)).plan.totalAed;
        r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
          totalAed: total + 1, at: at(3) });
        r.act({ kind: "approve-money", plan: "other", totalAed: total,
          at: at(3) });
        r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
          totalAed: total, at: at(3), signedInAs: "another-client" });
        await r.tick(at(4));
        expect(starts(r)).toEqual([]);
      });
    it("planted: silence never approves the money", async () => {
      const r = rig();
      await toMoney(r);
      for (const h of [24, 49, 200, 24 * 30]) await r.tick(at(h));
      expect(starts(r)).toEqual([]);
      expect((await state(r)).money).toBeUndefined();
    });
  });

describe("silence may approve wording, with one reminder, not money",
  () => {
    it("reminds once at 24 hours and approves at 48 hours", async () => {
      const r = rig();
      await r.pay(); linkBoth(r);
      await r.tick(START);
      await r.tick(at(25)); await r.tick(at(26));
      expect((await r.msgs()).filter((m) => m.en.includes("wait for you")))
        .toHaveLength(1);
      expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
      const ran = await r.tick(at(50));
      expect(ran[0]).toMatchObject({ slot: "money" });
      expect(r.log.filter((l) => l.startsWith("build"))).toHaveLength(2);
      expect(starts(r)).toEqual([]);
    });
    it("a regulated sector's wording waits for a person", async () => {
      const r = rig({ regulated: true });
      await r.pay(); linkBoth(r);
      await r.tick(START);
      for (const h of [25, 50, 400]) await r.tick(at(h));
      expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
    });
    it("two revision rounds, then the rule says no", async () => {
      const r = rig();
      await r.pay(); linkBoth(r);
      r.ports.preview.rewrite = async (_c, _o, old) => old;
      await r.tick(START);
      // each is written before the next: a round of its own
      for (let i = 0; i < 3; i++) {
        r.act({ kind: "revise", creative: "cr-meta", note: "warmer",
          at: at(1 + i) });
        await r.tick(at(1 + i));
      }
      await r.tick(at(5));
      expect(r.st.rounds).toBe(2);
      expect(JSON.stringify((await state(r)).held)).toContain("two rounds");
    });
  });

describe("the scheduler's rules read the ads order's own watch", () => {
  async function world(r: Rig) {
    const w = await orderWorld(false);
    w.deps.orders = combineWatches([adsOrderWatch(r.records,
      async () => [ORDER])]);
    return w;
  }
  const ids = (w: Awaited<ReturnType<typeof world>>, part: string) =>
    w.channel.sent.map((m) => m.id).filter((i) => i.includes(part));
  it("reminds every 24 hours while the order waits on the client",
    async () => {
      const r = rig(); const w = await world(r);
      await r.pay(START); await r.tick(START);
      await w.run();
      expect(ids(w, "nudge")).toEqual([]);
      w.jump(25 * H); await w.run();
      expect(ids(w, `${ORDER}/nudge`)).toEqual([`${ORDER}/nudge-1`]);
      w.jump(DAY + H); await w.run();
      expect(ids(w, `${ORDER}/nudge`)).toHaveLength(2);
    });
  it("asks the exact issue once, 7 days after the last round, and never "
    + "once the ads run", async () => {
    const r = rig(); const w = await world(r);
    r.ports.preview.rewrite = async (_c, _o, old) => old;
    await r.pay(START); linkBoth(r); await r.tick(START);
    r.act({ kind: "revise", creative: "cr-meta", note: "a", at: at(1) });
    await r.tick(at(1));
    r.act({ kind: "revise", creative: "cr-meta", note: "b", at: at(2) });
    await r.tick(at(3));
    w.jump(9 * DAY); await w.run(); await w.run();
    expect(ids(w, `${ORDER}/issue`)).toHaveLength(1);
  });
  it("stops asking once the campaigns run", async () => {
    const r = rig(); const w = await world(r);
    await toMoney(r);
    r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
      totalAed: (await state(r)).plan.totalAed, at: at(3) });
    await r.tick(at(4));
    w.jump(9 * DAY); await w.run();
    expect(ids(w, `${ORDER}/issue`)).toEqual([]);
    expect(ids(w, `${ORDER}/nudge`)).toEqual([]);
  });
});

describe("the dates of an order already on file", () => {
  it("are never made up for steps passed before", async () => {
    const r = rig();
    linkBoth(r);
    await r.pay();
    await r.tick(at(1));
    const k = `${C}/${ORDER}`;
    const s = await r.records.get<Record<string, unknown>>("ads-order", k);
    delete s!["done"];
    await r.records.put("ads-order", k, s);
    await r.tick(at(2));
    const now = await r.records.get<{ done?: object }>("ads-order", k);
    expect(now?.done).toBeUndefined();
  });
  it("date no later step when the order went back", () => {
    const s = fresh(at(0));
    markDone(s, "link", "build", at(2), { build: true });
    expect(s.done).toBeUndefined();
    markDone(s, "build", "build", at(2), { build: true });
    expect(s.done).toEqual({ build: at(2) });
  });
  it("keep the first showing of ads shown before", async () => {
    const r = rig();
    linkBoth(r);
    await r.pay();
    await r.tick(at(1));
    const k = `${C}/${ORDER}`;
    type S = { shownAt?: string; link?: string };
    const s = (await r.records.get<S>("ads-order", k))!;
    delete s.shownAt; delete s.link;
    await r.records.put("ads-order", k, { ...s, step: "creatives" });
    await r.tick(at(30));
    expect((await r.records.get<S>("ads-order", k))?.shownAt)
      .toBe(at(1));
  });
});

describe("our own failure on a step the client also answers", () => {
  it("is told once, and is with our team after a day", async () => {
    const r = rig();
    await r.pay(); linkBoth(r);
    r.ports.preview.show = async () => { throw new Error("writer down"); };
    for (const t of [START, at(1), at(2), at(3), at(30)]) await r.tick(t);
    const late = (await r.msgs()).filter((m) =>
      (m as { kind?: string }).kind === "delay");
    expect(late.length).toBeGreaterThanOrEqual(1);
    expect(late.length).toBeLessThanOrEqual(3);
    expect(new Set(late.map((m) => m.en)).size).toBe(late.length);
  });
});

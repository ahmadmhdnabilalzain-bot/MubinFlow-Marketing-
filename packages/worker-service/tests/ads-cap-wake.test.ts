// A seat of the click-cap talk that says nothing is asked again by the ads
// job's next pass once its slot comes, and no count ends it.
import { describe, expect, it } from "vitest";
import { marketingTalkWakeAt, type MarketingTalk }
  from "@payroll/engine/marketing";
import type { AdsPlan, CapAsk } from "../src/ads-ports";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { C, FORM, ORDER, own, rig, START } from "./ads-kit";

const plus = (iso: string, min: number) =>
  new Date(Date.parse(iso) + min * 60_000).toISOString();

const CAP_FORM = { ...FORM, goal: "visits" as const,
  emirates: [...FORM.emirates], platforms: [
    { platform: "youtube" as const, adAccount: null }],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" as const } };
type CapSeat = (a: CapAsk) => { yes?: boolean; words: string };
const AYE = { yes: true, words: "I accept it." };
const NAY = { yes: false, words: "Too dear for a local bakery." };
const MUTE = { words: "" };

function cap(seat: CapSeat) {
  const r = rig({ form: structuredClone(CAP_FORM), writes: ["youtube"] });
  r.st.linked = [own("youtube")];
  const asked: string[] = [];
  let bids = 0;
  r.ports.bid = async () => ({ aed: 1, why: `reason ${(bids += 1)}` });
  r.ports.capSeat = async (_c, _o, a) => {
    asked.push(a.role);
    return seat(a);
  };
  const talk = async () => (await r.records.list<{ talk: MarketingTalk }>(
    "ads-cap-talk"))[0]!.value.talk;
  const state = async () => (await r.records.list<{ held?: string }>(
    "ads-cap-talk"))[0]!.value;
  /** Three passes a minute apart: every first asking used up. */
  const hush = async () => {
    await r.pay();
    for (const m of [0, 1, 2]) await r.tick(plus(START, m));
  };
  /** A pass a minute before the talk is due asks nobody; the pass a
   * minute after it asks, and this is who was asked. */
  const wake = async () => {
    const due = marketingTalkWakeAt(await talk())!;
    const from = asked.length;
    await r.tick(plus(due, -1));
    expect(asked.slice(from)).toEqual([]);
    await r.tick(plus(due, 1));
    return { due, who: asked.slice(from) };
  };
  return { r, asked, talk, state, hush, wake, bids: () => bids };
}

describe("the click-cap seat that says nothing", () => {
  it("is asked again at its slots, and no count ends it", async () => {
    let mute = true;
    const w = cap(() => mute ? MUTE : AYE);
    await w.hush();
    expect(w.asked).toHaveLength(3);
    const first = await w.wake();
    expect(first.due).toBe(plus(START, 10));
    expect(first.who).toEqual(["performance-lead"]);
    const second = await w.wake();
    expect(second.due).toBe(plus(START, 60));
    expect(second.who).toEqual(["performance-lead"]);
    mute = false;
    const third = await w.wake();
    expect(third.due).toBe(plus(START, 360));
    expect((await w.talk()).state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
    expect(w.bids()).toBe(1);
  });

  it("the specialist too, its paid question asked again", async () => {
    const w = cap((a) => a.role === "performance-lead"
      && !a.material.includes("reason 2") ? NAY : AYE);
    const bid = w.r.ports.bid!;
    let mute = true, tried = 0;
    w.r.ports.bid = async (c, o, l, note) => {
      if (note && ((tried += 1), mute)) throw new Error("no answer");
      return bid(c, o, l, note);
    };
    await w.hush();
    const paid = tried;
    const due = marketingTalkWakeAt(await w.talk())!;
    await w.r.tick(plus(due, 1));
    expect(tried).toBe(paid + 1);
    mute = false;
    await w.r.tick(plus(marketingTalkWakeAt(await w.talk())!, 1));
    expect((await w.talk()).state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("silent on a ruling, it is not a refusal and is woken", async () => {
    let mute = true;
    const w = cap((a) => {
      if (a.flag === "stands") return { yes: true, words: "It stands." };
      if (!a.material.includes("ruling")) return NAY;
      return mute ? MUTE : AYE;
    });
    await w.r.pay();
    for (let m = 0; m < 8; m += 1) await w.r.tick(plus(START, m));
    expect((await w.state()).held).toBeUndefined();
    expect(marketingTalkWakeAt(await w.talk())).toBeDefined();
    mute = false;
    for (let n = 0; n < 4 && (await w.talk()).state !== "confirmed"; n += 1) {
      await w.r.tick(plus(marketingTalkWakeAt(await w.talk())!, 1));
    }
    expect((await w.talk()).state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
  });
});

const ODD = ["-", "...", "\u200b", "{}", "true", "False", "null",
  "{\"error\":\"x\"}", "[null]", "\"false\"", "false.", "```json\n{}\n```",
  "\u3164"];

describe("an answer a talk cannot take", () => {
  it.each(ODD)("%j with a yes is silence: not bought at every pass",
    async (words) => {
      const w = cap(() => ({ yes: true, words }));
      const rows: string[] = [];
      w.r.ports.capDoor = { held: async (_c, t) => (rows.push(t.id), true),
        released: async (_c, t) => t };
      await w.r.pay();
      for (let m = 0; m < 120; m += 1) await w.r.tick(plus(START, m));
      // three first askings, then the wakes at 10 and 60 minutes
      expect(w.asked).toHaveLength(5);
      expect(w.bids()).toBe(1);
      expect(new Set(rows).size).toBe(1);
      expect((await w.talk()).state).not.toBe("confirmed");
      expect(w.r.st.shows).toBe(0);
    });

  it("counts too where the talk itself refuses the move", async () => {
    // the manager's ruling and each side's word on it go the same way
    const w = cap((a) => a.flag === "stands"
      ? { yes: true, words: "It stands." }
      : a.material.includes("ruling") ? { yes: true, words: "-" } : NAY);
    await w.r.pay();
    for (let m = 0; m < 120; m += 1) await w.r.tick(plus(START, m));
    expect(w.asked.length).toBeLessThanOrEqual(16);
    expect((await w.talk()).state).not.toBe("confirmed");
  });
});

describe("a specialist whose reason says nothing", () => {
  it.each(["...", "\u3164", "null"])("%j sets no cap", async (why) => {
    const w = cap(() => AYE);
    w.r.ports.bid = async () => ({ aed: 1, why });
    await w.r.pay();
    for (let m = 0; m < 5; m += 1) await w.r.tick(plus(START, m));
    expect(w.asked).toEqual([]);
    expect(w.r.st.shows).toBe(0);
  });
});

describe("a budget change on a running campaign", () => {
  it("raises one row for the account manager, closed when undone",
    async () => {
      const w = cap(() => AYE);
      await w.r.pay();
      await w.r.tick(START);
      const key = `${C}/${ORDER}`;
      const state = (await w.r.records.get<{ plan: AdsPlan }>("ads-order",
        key))!;
      await w.r.records.put("ads-order", key, { ...state,
        launched: { youtube: { campaignId: "youtube-c1", at: START } } });
      const rows = async () => {
        const l = await w.r.e.host.ports.store.list(C, "alarm");
        return l.ok ? l.records.map((x) => x.record)
          .filter((a) => a.subject.startsWith("ads budget")) : [];
      };
      w.r.st.form!.adBudget.monthlyAed = 9000;
      for (let m = 1; m < 5; m += 1) await w.r.tick(plus(START, m));
      const [row] = await rows();
      expect(await rows()).toHaveLength(1);
      expect(row!.figures).toContain("the running campaign still has");
      expect(row!.closedAt).toBeUndefined();
      expect(row!.shelf).toBe("ads");
      w.r.st.form!.adBudget.monthlyAed = 6000;
      await w.r.tick(plus(START, 6));
      expect((await rows())[0]!.closedAt).toBeDefined();
    });
});

describe("a campaign already running", () => {
  it("keeps its cap while nothing is confirmed", async () => {
    let mute = false;
    const w = cap(() => mute ? MUTE : AYE);
    await w.r.pay();
    await w.r.tick(START);
    const key = `${C}/${ORDER}`;
    type State = { plan: AdsPlan; launched: object };
    const state = (await w.r.records.get<State>("ads-order", key))!;
    const cap1 = state.plan.platforms[0]!.bid;
    expect(cap1).toBeDefined();
    await w.r.records.put("ads-order", key, { ...state,
      launched: { youtube: { campaignId: "youtube-c1", at: START } } });
    mute = true;
    w.r.st.form!.adBudget.monthlyAed = 9000;
    const from = [w.asked.length, w.bids()];
    for (let m = 1; m < 30; m += 1) await w.r.tick(plus(START, m));
    const after = (await w.r.records.get<State>("ads-order", key))!;
    expect(after.plan.platforms[0]!.bid).toEqual(cap1);
    expect([w.asked.length, w.bids()]).toEqual(from);
    expect(w.r.log.filter((x) => /^(build|start):/.test(x)))
      .toEqual(w.r.log.filter((x) => x === "build:youtube"));
  });
});

describe("the budget row of a running campaign", () => {
  async function running() {
    const w = cap(() => AYE);
    await w.r.pay();
    await w.r.tick(START);
    const key = `${C}/${ORDER}`;
    const state = (await w.r.records.get<{ plan: AdsPlan }>("ads-order",
      key))!;
    await w.r.records.put("ads-order", key, { ...state,
      launched: { youtube: { campaignId: "youtube-c1", at: START } } });
    let m = 0;
    const tick = async (at: number) => w.r.tick(plus(START, (m = at)));
    const set = async (aed: number) => {
      w.r.st.form!.adBudget.monthlyAed = aed;
      for (let i = 0; i < 3; i += 1) await tick(m + 1);
    };
    const store = w.r.e.host.ports.store;
    const rows = async () => {
      const l = await store.list(C, "alarm");
      return (l.ok ? l.records.map((x) => x.record) : [])
        .filter((a) => a.subject.startsWith("ads budget"));
    };
    const open = async () => (await rows()).filter((a) =>
      !a.closedAt && !a.answer);
    const answer = async (at: number) => {
      const [a] = await open();
      expect(await marketingAnswerAlarm(store, C, a!.kind, a!.subject,
        plus(START, at), "account-manager",
        { kind: "action", words: "I have told the client." }))
        .toEqual({ ok: true });
    };
    return { set, tick, open, rows, answer };
  }
  it("is open again for the same figure", async () => {
    const t = await running();
    await t.set(9000);
    await t.set(6000);
    await t.set(9000);
    expect(await t.open()).toHaveLength(1);
  });
  it("stays one row on a second change, with the new figure", async () => {
    const t = await running();
    await t.set(9000);
    await t.set(12000);
    const open = await t.open();
    expect(open).toHaveLength(1);
    expect(open[0]!.figures).toContain("AED 400 asked");
    expect(open[0]!.history).toHaveLength(1);
  });
  it("a raised budget declined with words stays declined", async () => {
    const t = await running();
    await t.set(9000);
    await t.answer(5);
    await t.tick(2000);
    expect(await t.open()).toEqual([]);
  });
  it("a lowered budget says first what still spends, and is told again",
    async () => {
      const t = await running();
      await t.set(3000);
      const [row] = await t.open();
      expect(row!.figures).toMatch(
        /^the campaign still spends up to AED 200 a day; the client asked/);
      expect(row!.figures).toContain("AED 100: lower or pause it");
      await t.answer(5);
      await t.tick(6);
      expect(await t.open()).toEqual([]);
      await t.tick(400);
      // an answer lets it sleep a day, then it opens once
      expect(await t.open()).toEqual([]);
      await t.tick(1446);
      expect(await t.open()).toHaveLength(1);
      expect(await t.rows()).toHaveLength(1);
      await t.set(6000);
      expect(await t.open()).toEqual([]);
    });
});

describe("a lowered budget declared done", () => {
  async function lowered() {
    const w = cap(() => AYE);
    await w.r.pay();
    await w.r.tick(START);
    const key = `${C}/${ORDER}`;
    const state = (await w.r.records.get<{ plan: AdsPlan }>("ads-order",
      key))!;
    await w.r.records.put("ads-order", key, { ...state,
      launched: { youtube: { campaignId: "youtube-c1", at: START } } });
    w.r.st.form!.adBudget.monthlyAed = 3000;
    const tick = (m: number) => w.r.tick(plus(START, m));
    await tick(1);
    const store = w.r.e.host.ports.store;
    const open = async () => {
      const l = await store.list(C, "alarm");
      return (l.ok ? l.records.map((x) => x.record) : []).filter((a) =>
        a.subject.startsWith("ads budget") && !a.closedAt && !a.answer);
    };
    const done = async (m: number, dailyAed: number) => {
      const [a] = await open();
      expect(await marketingAnswerAlarm(store, C, a!.kind, a!.subject,
        plus(START, m), "account-manager", { kind: "action",
          words: "I set it on the platform.",
          reply: { do: "done", dailyAed } })).toEqual({ ok: true });
    };
    return { tick, open, done, sent: () => w.r.st.shows };
  }
  it.each([100, 0])("ends the row at AED %i a day, for good", async (aed) => {
    const t = await lowered();
    await t.done(2, aed);
    for (const m of [3, 1500, 3000, 6000]) await t.tick(m);
    expect(await t.open()).toEqual([]);
  });
  it("above the client's budget, ends nothing", async () => {
    const t = await lowered();
    await t.done(2, 150);
    await t.tick(3);
    await t.tick(1500);
    const [row] = await t.open();
    expect(row!.figures).toContain("up to AED 150 a day");
    expect(row!.figures).toContain("AED 100: lower or pause");
  });
});

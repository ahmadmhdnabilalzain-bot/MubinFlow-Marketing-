// A reader that falls silent on an ad's talk is asked again by the ads job's
// next pass once its slot comes: once, with no new ad made for the asking.
// So is a silent seat of the click-cap talk.
import { describe, expect, it } from "vitest";
import { marketingTalkWakeAt, type MarketingTalk }
  from "@payroll/engine/marketing";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import { ADS_TALKS, type AdsTalks } from "../src/ads-talk";
import type { AdsCreative, AdsPlan, CapAsk } from "../src/ads-ports";
import { adsPreviewOver } from "../src/ads-preview";
import { C, FORM, ORDER, own, rig, START } from "./ads-kit";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };
const ad = (en: string): AdsCreative => ({ id: "cr-meta",
  platform: "meta", text: { en, ar: "" } });
const plus = (iso: string, min: number) =>
  new Date(Date.parse(iso) + min * 60_000).toISOString();

describe("the ad reader that says nothing", () => {
  it("is asked once at its slot, then closes on its yes", async () => {
    const r = rig();
    let at = START, mute = false, asked = 0, made = 0;
    const read: PanelRead = async (q) => {
      asked += 1;
      const bad = q.question === GATE.question
        && q.material.includes("best");
      // no words once the rewrite is in front of the reader
      if (mute && made > 1) {
        return { verdict: "stop", why: "", costMicros: 0 };
      }
      return { verdict: bad ? "stop" : "clear",
        why: bad ? "not passed" : "plain", costMicros: 1 };
    };
    const preview = adsPreviewOver(r.e as never, preflightMaker(
      r.e as never, async () => { made += 1;
        return [ad(made === 1 ? "The best bread." : "Fresh bread.")]; },
      read, async () => undefined, () => at), () => at);
    const talk = async () => (await r.records.get<AdsTalks>(ADS_TALKS,
      `${C}/${ORDER}/${PLAN.id}`))!.talks[0]!;
    const run = () => preview.show(C, ORDER, PLAN)
      .then(() => "shown", () => "held");
    mute = true;
    expect(await run()).toBe("held");
    const due = marketingTalkWakeAt(await talk())!;
    expect(due).toBe(plus(START, 10));
    const calls = () => ({ asked, made });
    const before = calls();
    at = plus(due, -1);
    expect(await run()).toBe("held");
    expect(calls()).toEqual(before);
    at = plus(due, 1);
    expect(await run()).toBe("held");
    expect(asked - before.asked).toBeGreaterThan(0);
    expect(made).toBe(before.made);
    const one = asked - before.asked;
    // one asking is one reading of the ad: a call for each thing it reads
    expect(one).toBe(4);
    const next = marketingTalkWakeAt(await talk())!;
    at = plus(next, -1);
    await run();
    expect(asked - before.asked).toBe(one);
    mute = false;
    at = plus(next, 1);
    expect(await run()).toBe("shown");
    expect((await talk()).state).toBe("confirmed");
  });
});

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

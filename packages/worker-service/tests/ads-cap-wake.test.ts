// A seat of the click-cap talk that says nothing is asked again by the ads
// job's next pass once its slot comes, and no count ends it.
import { describe, expect, it } from "vitest";
import { marketingTalkWakeAt, type MarketingTalk }
  from "@payroll/engine/marketing";
import type { CapAsk } from "../src/ads-ports";
import { FORM, own, rig, START } from "./ads-kit";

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

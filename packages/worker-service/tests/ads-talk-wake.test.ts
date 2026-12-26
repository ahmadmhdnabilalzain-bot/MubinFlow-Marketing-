// A reader that falls silent on an ad's talk is asked again by the ads job's
// next pass once its slot comes: once, with no new ad made for the asking.
import { describe, expect, it } from "vitest";
import { marketingTalkWakeAt } from "@payroll/engine/marketing";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import { ADS_TALKS, type AdsTalks } from "../src/ads-talk";
import type { AdsCreative, AdsPlan } from "../src/ads-ports";
import { adsPreviewOver } from "../src/ads-preview";
import { C, ORDER, rig, START } from "./ads-kit";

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

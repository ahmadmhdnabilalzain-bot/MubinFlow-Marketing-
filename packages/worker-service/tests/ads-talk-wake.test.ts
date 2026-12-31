// A reader that falls silent on an ad's talk is asked again by the ads job's
// next pass once its slot comes: once, with no new ad made for the asking.
import { describe, expect, it } from "vitest";
import { marketingTalkWakeAt } from "@payroll/engine/marketing";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import { ADS_TALKS, type AdsTalks } from "../src/ads-talk";
import type { AdsCreative, AdsPlan } from "../src/ads-ports";
import { adsPreviewOver } from "../src/ads-preview";
import { C, ORDER, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";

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
      read, yesSigner, async () => undefined, () => at), () => at);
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

describe("the ad reader or writer whose answer throws", () => {
  it.each(["reader", "writer"] as const)(
    "%s: counted, told once, nothing bought in between", async (who) => {
      const r = rig();
      let at = START, broken = true, asked = 0, made = 0;
      const read: PanelRead = async (q) => {
        asked += 1;
        const bad = q.question === GATE.question
          && q.material.includes("best");
        if (broken && who === "reader" && made > 1) {
          throw new Error("the reader broke");
        }
        return { verdict: bad ? "stop" : "clear",
          why: bad ? "not passed" : "plain", costMicros: 1 };
      };
      const preview = adsPreviewOver(r.e as never, preflightMaker(
        r.e as never, async (_c, _o, _p, change) => { made += 1;
          if (broken && who === "writer" && change) {
            throw new Error("the writer broke");
          }
          return [ad(change ? "Fresh bread." : "The best bread.")]; },
        read, yesSigner, async () => undefined, () => at), () => at);
      const run = (minutes: number) => {
        at = plus(START, minutes);
        return preview.show(C, ORDER, PLAN)
          .then(() => "shown", () => "held");
      };
      const bought = () => who === "reader" ? asked : made;
      const rows = async () => {
        const l = await r.e.host.ports.store.list(C, "alarm",
          (a) => a.kind === "talk-held");
        return l.ok ? l.records.length : -1;
      };
      // a broken call waits its gap: due at 0, 10, 60, 360, then 720
      for (const m of [0, 10]) expect(await run(m)).toBe("held");
      expect(await rows()).toBe(0);
      expect(await run(60)).toBe("held");
      expect(await rows()).toBe(1);
      const after = bought();
      for (const m of [61, 65, 359]) expect(await run(m)).toBe("held");
      expect(bought()).toBe(after);
      expect(await run(360)).toBe("held");
      expect(bought()).toBeGreaterThan(after);
      const next = bought();
      expect(await run(361)).toBe("held");
      expect(bought()).toBe(next);
      expect(await rows()).toBe(1);
      broken = false;
      expect(await run(720)).toBe("shown");
    });
});

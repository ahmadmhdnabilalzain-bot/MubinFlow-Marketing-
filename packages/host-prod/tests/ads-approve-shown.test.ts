// An approval covers the ad the page showed, and no other (LEDGER 4un).
// The real door, the real preview records and the real order machine;
// only the platforms and the writer of words are stand-ins.
import { signingMaker } from
  "../../worker-service/tests/ads-sign-kit";
import { describe, expect, it } from "vitest";
import {
  ADS_ORDER_STATE, adsPreviewOver, type AdsState, type CreativeMaker,
} from "@payroll/marketing-worker-service";
import { at, C, ORDER, own, rig } from
  "../../worker-service/tests/ads-kit";
import { actOver, viewOver } from "../src/ads-doors";

const SEAT = { client: C, name: "Noor" };
const PLAN = `${ORDER}-plan1`;
const words: CreativeMaker = async (_c, _o, plan, change) =>
  plan.platforms.map((p) => ({ id: `cr-${p.platform}`,
    platform: p.platform, text: change
      ? { en: "Warm bread today", ar: "خبز دافئ اليوم" }
      : { en: "Fresh bread", ar: "خبز طازج" } }));

async function world() {
  const r = rig();
  let clock = at(0);
  r.ports.preview = adsPreviewOver(r.e as never,
    signingMaker(r.records, words), () => clock);
  r.st.linked = [own("meta"), own("tiktok")];
  const tick = async (h: number) => { clock = at(h); await r.tick(clock); };
  await r.pay();
  await tick(0);
  const act = (a: object, h: number) => actOver(r.records as never, at(h),
    SEAT, ORDER, a as never);
  const ad = async (id: string) => (await viewOver(r.records as never, C,
    ORDER, PLAN))!.creatives.find((c) => c.id === id)!;
  const state = async () => (await r.records.get<AdsState>(
    ADS_ORDER_STATE, `${C}/${ORDER}`))!;
  const approve = async (creative: string, h: number, shown?: string) =>
    act({ kind: "approve-creative", creative,
      shown: shown ?? (await ad(creative)).mark }, h);
  return { r, tick, act, ad, state, approve };
}
const started = (log: string[]) => log.filter((x) => x.startsWith("start:"));

describe("an ad being changed", () => {
  it("is not approved until the new words are there, and then launches",
    async () => {
      const w = await world();
      const old = await w.ad("cr-meta");
      await w.approve("cr-tiktok", 1);
      await w.act({ kind: "revise", creative: "cr-meta",
        note: "say it is warm" }, 2);
      // asked for, not yet taken up by the worker
      expect((await w.ad("cr-meta")).changing).toBe(true);
      expect(await w.approve("cr-meta", 2, old.mark))
        .toEqual({ ok: false, why: "changing" });
      // the writer fails: the rewrite is still running
      const real = w.r.ports.preview.rewrite!;
      w.r.ports.preview.rewrite = async () => { throw new Error("busy"); };
      await w.tick(3);
      expect((await w.state()).creatives["cr-meta"]!.status)
        .toBe("rewriting");
      expect(await w.approve("cr-meta", 3, old.mark))
        .toEqual({ ok: false, why: "changing" });
      await w.tick(4);
      expect((await w.state()).creatives["cr-meta"]!.status)
        .toBe("rewriting");
      expect((await w.state()).money).toBeUndefined();
      expect(started(w.r.log)).toEqual([]);
      // the new words are there; the old page's approval is not theirs
      w.r.ports.preview.rewrite = real;
      await w.tick(5);
      expect((await w.ad("cr-meta")).text.en).toBe("Warm bread today");
      expect(await w.approve("cr-meta", 6, old.mark))
        .toEqual({ ok: false, why: "changed" });
      expect(await w.approve("cr-meta", 7)).toEqual({ ok: true });
      await w.tick(8);
      await w.act({ kind: "approve-money", plan: PLAN,
        totalAed: (await w.state()).plan!.totalAed }, 9);
      await w.tick(10);
      expect(started(w.r.log)).toEqual(["start:meta", "start:tiktok"]);
    });

  it("is not approved by an act the door did not check", async () => {
    const w = await world();
    const old = await w.ad("cr-meta");
    await w.act({ kind: "revise", creative: "cr-meta", note: "warm" }, 1);
    const late = { id: "late", at: at(1), by: "Noor", signedInAs: C,
      kind: "approve-creative", creative: "cr-meta", shown: old.mark };
    await w.r.records.put("ads-act-row", `${C}/${ORDER}/late`, late);
    await w.tick(2);
    expect((await w.state()).creatives["cr-meta"]!.status).toBe("shown");
  });

  it("is refused without the page's version, and for an ad not there",
    async () => {
      const w = await world();
      expect(await w.act({ kind: "approve-creative",
        creative: "cr-meta" }, 1)).toEqual({ ok: false, why: "changed" });
      expect(await w.act({ kind: "approve-creative", creative: "cr-none",
        shown: "x" }, 1)).toEqual({ ok: false, why: "changed" });
    });

  it("is not changed once its campaign is made: those words stay",
    async () => {
      const w = await world();
      await w.approve("cr-meta", 1);
      await w.approve("cr-tiktok", 1);
      await w.tick(2);
      expect(await w.act({ kind: "revise", creative: "cr-meta",
        note: "warm" }, 3)).toEqual({ ok: false, why: "already made" });
      // one queued before it was made is not taken either
      await w.r.records.put("ads-act-row", `${C}/${ORDER}/old`, {
        id: "old", at: at(3), by: "Noor", signedInAs: C, kind: "revise",
        creative: "cr-meta", note: "warm" });
      await w.tick(4);
      expect((await w.state()).creatives["cr-meta"]!.status)
        .toBe("approved");
    });
});

describe("an own edit filed and then not taken", () => {
  it("is said on the client's view", async () => {
    const w = await world();
    // filed past the door, as a yes or a build can land before the tick
    await w.act({ kind: "edit", creative: "cr-meta",
      en: "Guaranteed bread", ar: "خبز طازج" }, 1);
    await w.tick(1);
    expect(await w.ad("cr-meta")).toMatchObject({
      refused: expect.stringContaining("a claim we do not make") });
  });
});

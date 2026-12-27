// The ads order's preview door (LEDGER 4un, 4ry): the plan, the creatives
// and the budget are mailed with a preview link at once, once for a plan;
// two revision rounds for each creative, then the engine's rule says no.
import { ADS_PLATFORMS } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { forecastPlan } from "../src/ads-forecast";
import { memoryRecords } from "../src/records";
import {
  adsPreviewOver, recordAdsAct, standInCreatives,
} from "../src/ads-preview";
import type { AdsAct, AdsPlan } from "../src/ads-ports";
import { queuedMessages } from "../src/client-messages";
import { at, C, ORDER, own, rig, START } from "./ads-kit";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 },
    { platform: "tiktok", adAccountId: "tiktok-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };

function door() {
  const records = memoryRecords();
  const e = { records, host: { ports: { notify: { put: async () =>
    ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
  let made = 0;
  const preview = adsPreviewOver(e as never, async (c, o, p) => {
    made++; return standInCreatives(c, o, p); }, () => START);
  return { records, preview, made: () => made };
}

describe("the plan, creatives and budget are mailed at once", () => {
  it("queues one mail with the link, the budget and each ad", async () => {
    const d = door();
    const shown = await d.preview.show(C, ORDER, PLAN);
    expect(shown.creatives.map((c) => c.id)).toEqual(["cr-meta",
      "cr-tiktok"]);
    const mail = await queuedMessages(d.records, C);
    expect(mail).toHaveLength(1);
    expect(mail[0]!.link).toBe(shown.link);
    expect(mail[0]!.en).toContain("AED 3000 in all");
    expect(mail[0]!.en).toContain("Meta up to AED 50 a day");
    expect(mail[0]!.ar).toContain("3000");
    expect(mail[0]!.en).not.toMatch(/fee|price/i);
  });
  it("is idempotent for a plan id: one mail, one set of ads", async () => {
    const d = door();
    const a = await d.preview.show(C, ORDER, PLAN);
    const b = await d.preview.show(C, ORDER, PLAN);
    expect(b).toEqual(a);
    expect(d.made()).toBe(1);
    expect(await queuedMessages(d.records, C)).toHaveLength(1);
  });
  it("mails a new plan id again", async () => {
    const d = door();
    await d.preview.show(C, ORDER, PLAN);
    await d.preview.show(C, ORDER, { ...PLAN, id: `${ORDER}-plan2` });
    expect(await queuedMessages(d.records, C)).toHaveLength(2);
  });
});

describe("the client's acts", () => {
  const act = (id: string, when: string): AdsAct => ({ id, at: when,
    by: "Sara", signedInAs: C, kind: "approve-creative",
    creative: "cr-meta" });
  it("are read oldest first and kept once each", async () => {
    const d = door();
    await recordAdsAct(d.records, C, ORDER, act("a2", at(2)));
    await recordAdsAct(d.records, C, ORDER, act("a1", at(1)));
    await recordAdsAct(d.records, C, ORDER, act("a1", at(1)));
    expect((await d.preview.acts(C, ORDER)).map((a) => a.id))
      .toEqual(["a1", "a2"]);
    expect(await d.preview.acts(C, "other")).toEqual([]);
  });
});

describe("two revision rounds, then the rule says no", () => {
  it("grants two rounds and refuses the third, politely", async () => {
    const d = door();
    await d.preview.show(C, ORDER, PLAN);
    const r1 = await d.preview.revise(C, ORDER, "cr-meta", "make the "
      + "text shorter");
    const r2 = await d.preview.revise(C, ORDER, "cr-meta", "change the "
      + "colour of the words");
    const r3 = await d.preview.revise(C, ORDER, "cr-meta", "one more");
    expect([r1, r2]).toEqual([{ ok: true, round: 1 },
      { ok: true, round: 2 }]);
    expect(r3.ok).toBe(false);
    if (!r3.ok) expect(r3.why).toContain("two revision rounds");
    const en = (await queuedMessages(d.records, C)).map((m) => m.en);
    expect(en.filter((t) => t.includes("two changes"))).toHaveLength(1);
  });
  it("counts each creative on its own", async () => {
    const d = door();
    await d.preview.show(C, ORDER, PLAN);
    await d.preview.revise(C, ORDER, "cr-meta", "shorter text");
    await d.preview.revise(C, ORDER, "cr-meta", "shorter text again");
    expect(await d.preview.revise(C, ORDER, "cr-tiktok", "shorter"))
      .toEqual({ ok: true, round: 1 });
  });
});

describe("through the order's machine", () => {
  it("mails at once, then holds the third revision", async () => {
    const r = rig();
    r.ports.preview = adsPreviewOver(r.e as never, standInCreatives,
      () => START);
    await r.pay(); r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    const mail = (await queuedMessages(r.records, C)).filter((m) =>
      m.link !== undefined);
    expect(mail).toHaveLength(1);
    for (const [i, note] of ["shorter", "bolder", "again"].entries()) {
      await recordAdsAct(r.records, C, ORDER, { id: `r${i}`,
        at: at(1 + i), by: "Sara", signedInAs: C, kind: "revise",
        creative: "cr-meta", note });
      await r.tick(at(1 + i));
    }
    const s = (await r.records.get<{ creatives: Record<string, {
      rounds: number }>; held: Record<string, string[]> }>("ads-order",
      `${C}/${ORDER}`))!;
    expect(s.creatives["cr-meta"]!.rounds).toBe(2);
    expect(s.held["cr-meta"]![0]).toContain("two revision rounds");
  });
});

describe("the preview mail of each ad platform", () => {
  it.each(ADS_PLATFORMS)("is sent with its forecast (%s)",
    async (platform) => {
      const d = door();
      const platforms = [{ platform, adAccountId: "a", dailyAed: 100,
        days: 30, totalAed: 3000 }];
      await d.preview.show(C, ORDER, { ...PLAN, platforms,
        forecast: forecastPlan({ platforms }, START) });
      const mail = await queuedMessages(d.records, C);
      expect(mail).toHaveLength(1);
      for (const text of [mail[0]!.en, mail[0]!.ar]) {
        expect(text).toContain("Forecast (all figures are estimates");
        expect(text).not.toContain("daily minimum");
      }
    });
});

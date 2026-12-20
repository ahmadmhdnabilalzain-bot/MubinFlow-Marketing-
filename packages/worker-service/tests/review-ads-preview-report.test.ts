// Review of the ads preview door and the month's report: a revision
// round is counted once, the pieces are known before they can be asked,
// acts are read in the order they happened, no act is lost to another,
// and a report once made is always told to the client.
import { describe, expect, it } from "vitest";
import type { AdsState } from "../src/ads-core";
import type { AdsAct, AdsPlan, AdsPorts } from "../src/ads-ports";
import {
  adsPreviewOver, PIECES, recordAdsAct, ROUNDS, standInCreatives,
} from "../src/ads-preview";
import { adsReportJobs, REPORT } from "../src/ads-report";
import { memoryRecords, type ServiceRecords } from "../src/records";
import { C, ORDER, rig, START } from "./ads-kit";

const PLAN: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
  totalAed: 3000, startDate: "2026-12-02", platforms: [
    { platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
      totalAed: 1500 },
    { platform: "tiktok", adAccountId: "tiktok-1", dailyAed: 50, days: 30,
      totalAed: 1500 }] };
const env = (records: ServiceRecords) => ({ records, host: { ports: {
  notify: { put: async () => ({ ok: true }) },
  store: { get: async () => ({ ok: false }) } } } }) as never;

describe("a revision is counted once", () => {
  it("the same act asked twice is one round", async () => {
    const records = memoryRecords();
    const p = adsPreviewOver(env(records), standInCreatives, () => START);
    await p.show(C, ORDER, PLAN);
    const a = await p.revise(C, ORDER, "cr-meta", "change the colour",
      "act-1");
    const b = await p.revise(C, ORDER, "cr-meta", "change the colour",
      "act-1");
    expect(a).toEqual({ ok: true, round: 1 });
    expect(b).toEqual({ ok: true, round: 1 });
    expect((await records.get<unknown[]>(ROUNDS, `${C}/${ORDER}`))!)
      .toHaveLength(1);
    // A different act is the second round.
    expect(await p.revise(C, ORDER, "cr-meta", "change the font",
      "act-2")).toEqual({ ok: true, round: 2 });
  });

  it("the order machine hands the act's id to the door", async () => {
    const r = rig();
    const seen: (string | undefined)[] = [];
    r.ports.preview.revise = async (...a: unknown[]) => {
      seen.push(a[4] as string | undefined);
      return { ok: true, round: 1 };
    };
    await r.pay();
    r.st.linked = [{ platform: "meta", accountId: "m", username: "u",
      owned: true }, { platform: "tiktok", accountId: "t", username: "u",
      owned: true }];
    await r.tick(START);
    r.act({ kind: "revise", creative: "cr-meta", note: "change colour" });
    await r.tick(START);
    expect(seen).toEqual(["a1"]);
  });
});

describe("the pieces are known whenever the creatives are", () => {
  it("a failed write of the count does not leave it missing", async () => {
    const inner = memoryRecords();
    let fail = true;
    const records: ServiceRecords = { ...inner,
      put: async (c, k, v) => {
        if (c === PIECES && fail) { fail = false; throw new Error("io"); }
        await inner.put(c, k, v);
      } };
    const p = adsPreviewOver(env(records), standInCreatives, () => START);
    await p.show(C, ORDER, PLAN).catch(() => undefined);
    await p.show(C, ORDER, PLAN);
    expect(await records.get<number>(PIECES, `${C}/${ORDER}`)).toBe(2);
  });
});

describe("the client's acts", () => {
  const act = (id: string, at: string): AdsAct => ({ id, at, by: "Sara",
    signedInAs: C, kind: "approve-creative", creative: "cr-meta" });

  it("are read in the order of the instants, not of the text", async () => {
    const records = memoryRecords();
    const p = adsPreviewOver(env(records), standInCreatives, () => START);
    // 12:00 at +04:00 is 08:00 UTC: earlier than 09:00 UTC.
    await recordAdsAct(records, C, ORDER, act("late",
      "2026-12-01T09:00:00.000Z"));
    await recordAdsAct(records, C, ORDER, act("early",
      "2026-12-01T12:00:00+04:00"));
    expect((await p.acts(C, ORDER)).map((a) => a.id)).toEqual(
      ["early", "late"]);
  });

  it("two written together are both kept", async () => {
    const records = memoryRecords();
    const p = adsPreviewOver(env(records), standInCreatives, () => START);
    await Promise.all([
      recordAdsAct(records, C, ORDER, act("a", "2026-12-01T09:00:00Z")),
      recordAdsAct(records, C, ORDER, act("b", "2026-12-01T09:00:01Z"))]);
    expect((await p.acts(C, ORDER)).map((a) => a.id)).toEqual(["a", "b"]);
  });
});

describe("the month's report", () => {
  const month = { spendAed: 1400, reach: 10, clicks: 2, results: 1 };
  const pp = (platform: "meta" | "tiktok") => ({ platform,
    adAccountId: "a", dailyAed: 50, days: 30, totalAed: 1500 });
  async function seeded() {
    const r = rig();
    await r.pay();
    const s = { step: "running", since: START, linked: [], asked: [],
      creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
      baseline: {}, plan: { id: "o1-plan1", monthlyAed: 3001,
        totalAed: 3000, startDate: "2026-12-02",
        platforms: [pp("meta"), pp("tiktok")] },
      money: { plan: "o1-plan1", totalAed: 3000, by: "Sara", at: START,
        how: "client-signed-in" }, built: {},
      launched: { meta: { at: START }, tiktok: { at: START } } };
    await r.records.put("ads-order", `${C}/${ORDER}`, s);
    r.ports.run = { ...r.ports.run, totals: async () => month };
    return r;
  }
  const due = "2026-12-31T08:00:00.000Z";

  it("is told to the client even when the first telling failed",
    async () => {
      const r = await seeded();
      const put = r.records.put.bind(r.records);
      let fail = true;
      r.records.put = async (c, k, v) => {
        if (c === "client-message" && fail) { fail = false;
          throw new Error("outbox down"); }
        return put(c, k, v);
      };
      const had = (await r.msgs()).length;
      const first = await adsReportJobs(r.e, r.ports, C, due);
      expect(first[0]!.state).toBe("retrying");
      const second = await adsReportJobs(r.e, r.ports, C, due);
      expect(second[0]!.state).toBe("done");
      expect(await r.msgs()).toHaveLength(had + 1);
      expect(await adsReportJobs(r.e, r.ports, C, due)).toEqual([]);
      expect(await r.records.get(REPORT, `${C}/${ORDER}`)).toBeDefined();
    });

  it("one order that cannot be read does not stop the others",
    async () => {
      const r = await seeded();
      const s = (await r.records.get<AdsState>("ads-order",
        `${C}/${ORDER}`))!;
      await r.records.put("ads-order", `${C}/o2`, s);
      await r.records.put("ads-order-config", `${C}/o2`,
        { paid: true, paidAt: START });
      const ports: AdsPorts = { ...r.ports, order: { ...r.ports.order,
        orders: async () => ["o1", "o2"],
        config: async (c, o) => {
          if (o === "o1") throw new Error("settings unreadable");
          return r.ports.order.config(c, o);
        } } };
      const ran = await adsReportJobs(r.e, ports, C, due);
      expect(ran.map((x) => x.job)).toContain("ads-report:o2");
    });
});

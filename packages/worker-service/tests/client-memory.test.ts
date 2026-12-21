// Client memory in the service (owner rules 4vc, 4vy, 4wk): the order
// opens with a client record, a hand-over is filed, the month's report
// states the bar, and a figure behind its pace adds a corrective step
// that is recorded, told once and repeated in the weekly message. Free:
// recorded doors, a fixture client.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { marketingWeeklyPacingText } from "@payroll/engine/marketing";
import { adsReportJobs } from "../src/ads-report";
import {
  fileChannelFigures, fileHandOver, fileServiceResults, openClientRecord,
  readClientRecord,
} from "../src/client-memory";
import { logoJobs, logoOrderPorts, type LogoEvents, type LogoMakers }
  from "../src/logo-ports";
import { pacingFor } from "../src/figures-pacing";
import { PACING, recordPacing, weeklyPacing } from "../src/pacing-steps";
import { queuedMessages } from "../src/client-messages";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import type { AdsState } from "../src/ads-core";
import type { AdsPlatform, AdsPorts, AdsTotals } from "../src/ads-ports";
import { C, ORDER, rig, START } from "./ads-kit";

const KEY = `${C}/${ORDER}`;
const T = (spendAed: number, reach: number, clicks: number,
  results: number): AdsTotals => ({ spendAed, reach, clicks, results });

describe("ads: the order opens with a record; the report states the bar",
  () => {
    const pp = (platform: AdsPlatform) => ({ platform, adAccountId: "a",
      dailyAed: 50, days: 30, totalAed: 1500 });
    it("opens the client's record at payment, and keeps what it holds",
      async () => {
        const r = rig();
        await r.pay();
        expect(await readClientRecord(r.records, C))
          .toEqual({ version: 1, pieces: [] });
        await fileChannelFigures(r.records, C, "2026-11", "meta",
          { clicks: 1 });
        await r.pay();
        expect((await readClientRecord(r.records, C)).channels).toHaveLength(1);
      });
    it("says whether last period's figure was beaten, per channel",
      async () => {
        const r = rig();
        await r.pay();
        const s = { step: "running", since: START, linked: [], asked: [],
          creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
          baseline: null, plan: { id: "p", monthlyAed: 3001,
            totalAed: 3000, startDate: "2026-12-02",
            platforms: [pp("meta")] },
          money: { plan: "p", totalAed: 3000, by: "S", at: START,
            how: "client-signed-in" }, built: {},
          launched: { meta: { at: START } } } as unknown as AdsState;
        await r.records.put("ads-order", KEY, s);
        r.ports.run = { spend: async () => ({ spentAed: 0, results: 0 }),
          pause: async () => {},
          totals: async () => T(1400, 4200, 210, 12) } as AdsPorts["run"];
        await fileChannelFigures(r.records, C, "2026-11", "meta",
          { reach: 3000, clicks: 300, results: 5 });
        await adsReportJobs(r.e, r.ports, C, "2027-01-02T05:00:00.000Z");
        const m = (await queuedMessages(r.records, C)).find((x) =>
          x.key === `ads/${ORDER}/report`)!;
        expect(m.en).toContain("Against last period:");
        expect(m.en).toContain("meta clicks: 210 against 300: not beaten");
        expect(m.en).toContain("meta reach: 4200 against 3000: beaten");
      });
  });

describe("logo: a delivered order is filed in the client's record", () => {
  it("files the logo once, and only when delivered", async () => {
    const records = memoryRecords();
    let delivered = false;
    const ev: LogoEvents = { orders: async () => ["L1"],
      list: async () => (delivered ? [{ kind: "delivered" }] : []) as never,
      add: async () => undefined };
    const m = { maySpend: async () => ({ ok: true }) } as unknown as
      LogoMakers;
    const ports = logoOrderPorts(ev, m, () => "2026-12-20T06:00:00Z");
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { logoOrders: ports } as JobPorts,
      host: { run: {}, ports: {} } } as never;
    const row = JOBS.find((j) => j.id === "logo-order")!;
    await logoJobs(e, row, "demo", "2026-12-20T06:00:00Z", "Asia/Dubai")
      .catch(() => []);
    expect((await readClientRecord(records, "demo")).pieces).toEqual([]);
    delivered = true;
    await logoJobs(e, row, "demo", "2026-12-21T06:00:00Z", "Asia/Dubai")
      .catch(() => []);
    await logoJobs(e, row, "demo", "2026-12-22T06:00:00Z", "Asia/Dubai")
      .catch(() => []);
    const p = (await readClientRecord(records, "demo")).pieces;
    expect(p.map((x) => (x as { id: string }).id)).toEqual(["L1/logo"]);
  });
});

describe("hand-over and results", () => {
  it("files a piece once; results attach; unmatched rows are listed",
    async () => {
      const r = memoryRecords();
      await openClientRecord(r, "c");
      const piece = { id: "o/p1", date: "2026-12-01", channel: "meta",
        format: "ad", idea: "the dates of the oasis", hook: "Forty days" };
      expect(await fileHandOver(r, "c", [piece])).toEqual(["o/p1"]);
      expect(await fileHandOver(r, "c", [piece])).toEqual([]);
      const out = await fileServiceResults(r, "c", [
        { adId: "x", variantId: "o/p1", impressions: 1000, clicks: 20 },
        { adId: "zzz", impressions: 10, clicks: 1 }], "2026-12");
      expect(out).toEqual({ attached: ["o/p1"], unmatched: ["zzz"] });
    });
});

describe("the pacing watch writes the plan and tells the client", () => {
  const C2 = "demo-bakery";
  const add = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`)
    + n * 86_400_000).toISOString().slice(0, 10);
  async function seeded() {
    const h = marketingMemoryHost();
    const store = h.ports.store;
    await store.create(C2, "connection", { client: C2,
      platform: "instagram", wayIn: "operator-app", state: "linked",
      accountLabelData: "demo", secretRef: "secret:demo:abcd1234",
      consents: [], updatedAt: "2026-09-01T06:00:00.000Z" });
    // the previous cycle reached 100 a day, this one 60 so far
    for (let i = 0; i < 45; i += 1) {
      const day = add("2026-09-01", i);
      const r = await store.create(C2, "daily-reading", { client: C2,
        platform: "instagram", day, state: "read",
        figures: { reach: i < 30 ? 100 : 60, views: 0, profileVisits: 0,
          followers: 0, likes: 0, comments: 0, shares: 0, saves: 0,
          interactions: 0, linkTaps: 0 },
        readAt: `${day}T06:00:00.000Z`,
        source: { platform: "instagram", via: "t" } } as never);
      if (!r.ok) throw new Error(`day ${day}: ${JSON.stringify(r)}`);
    }
    return { h, store };
  }
  it("reads the days, raises the steps, tells once, repeats weekly",
    async () => {
      const { store } = await seeded();
      const d = { store, read: (async () => ({ ok: false })) as never,
        now: async () => "2026-10-15T08:00:00.000Z" };
      const made = await store.create(C2, "targets", { client: C2,
        period: "2026-10-01-90d", startsOn: "2026-10-01",
        chosen: "standard", version: 1,
        computedAt: "2026-09-30T06:00:00.000Z",
        tiers: [{ tier: "standard", rows: [], noBasisYet: [] }] } as never);
      expect(made.ok).toBe(true);
      const read = await pacingFor(d, C2, "2026-10-15");
      expect(read.records.length).toBeGreaterThan(0);
      const records = memoryRecords();
      const e = { records, host: { ports: { notify: { put: async () => ({
        ok: true }) }, store: { get: async () => ({ ok: false }) } } } } as
        never;
      expect(await recordPacing(e, C2, read.records, "2026-10-15T08:00:00Z"))
        .toBeGreaterThan(0);
      expect(await recordPacing(e, C2, read.records, "2026-10-15T09:00:00Z"))
        .toBe(0);
      expect((await records.list(PACING)).length).toBeGreaterThan(0);
      expect(await weeklyPacing(e, C2, "2026-W42", "2026-10-19T08:00:00Z"))
        .toBe(true);
      const w = (await queuedMessages(records, C2)).find((m) =>
        m.key === "pacing/week/2026-W42")!;
      expect(w.en).toBe(marketingWeeklyPacingText(read.records));
    });
});

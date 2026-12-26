// The month's report of the ads order (LEDGER 4un): the figures from
// before we started, beside the figures of the month, per platform; made
// once, the day after the month ends; no cause is claimed and no earlier
// figure is invented. The platform door is a recorded stand-in (4uo).
import { describe, expect, it } from "vitest";
import type { AdsState } from "../src/ads-core";
import type { AdsPlatform, AdsPorts, AdsTotals } from "../src/ads-ports";
import { adsReportJobs, REPORT, reportWords } from "../src/ads-report";
import { plainProblems } from "../src/client-messages";
import { C, ORDER, rig, START } from "./ads-kit";

const KEY = `${C}/${ORDER}`;
const T = (spendAed: number, reach: number, clicks: number,
  results: number): AdsTotals => ({ spendAed, reach, clicks, results });
const before = { meta: T(0, 1000, 40, 4), tiktok: T(0, 500, 10, 0) };
const month: Record<string, AdsTotals> = { meta: T(1480, 4200, 210, 12),
  tiktok: T(1390, 3000, 90, 5) };

const pp = (platform: AdsPlatform) => ({ platform, adAccountId: "a",
  dailyAed: 50, days: 30, totalAed: 1500 });

/** An order already running, as the machine leaves it, and the doors. */
async function seeded(o: { baseline?: AdsState["baseline"] } = {}) {
  const r = rig();
  await r.pay();
  const s = { step: "running", since: START, linked: [], asked: [],
    creatives: {}, reminded: [], seenActs: [], failures: {}, held: {},
    baseline: "baseline" in o ? o.baseline : before,
    plan: { id: "o1-plan1", monthlyAed: 3001, totalAed: 3000,
      startDate: "2026-12-02", platforms: [pp("meta"), pp("tiktok")] },
    money: { plan: "o1-plan1", totalAed: 3000, by: "Sara", at: START,
      how: "client-signed-in" },
    built: {}, launched: { meta: { at: START }, tiktok: { at: START } } };
  await r.records.put("ads-order", KEY, s);
  const asked: string[] = [];
  const run: AdsPorts["run"] = { spend: async () => ({ spentAed: 0,
    results: 0 }), pause: async () => {},
  totals: async (_c, _o, x, from, to) => { asked.push(`${x} ${from} ${to}`);
    return month[x]!; } };
  r.ports.run = run;
  const jobs = (when: string) => adsReportJobs(r.e, r.ports, C, when);
  return { ...r, asked, jobs };
}

describe("the month's report", () => {
  it("is not made before the month is over", async () => {
    const r = await seeded();
    expect(await r.jobs("2026-12-30T08:00:00.000Z")).toEqual([]);
    expect(r.asked).toEqual([]);
  });
  it("sets the figures from before beside the figures of the month",
    async () => {
      const r = await seeded();
      const ran = await r.jobs("2027-01-02T05:00:00.000Z");
      expect(ran).toEqual([{ job: `ads-report:${ORDER}`,
        slot: "2026-12-02", state: "done" }]);
      expect(r.asked).toEqual(["meta 2026-12-02 2026-12-31",
        "tiktok 2026-12-02 2026-12-31"]);
      const rep = (await r.records.get<{ rows: { platform: string;
        before: AdsTotals; now: AdsTotals; change: Record<string, number> }[];
      spentAed: number; approvedAed: number }>(REPORT, KEY))!;
      expect(rep.rows[0]).toMatchObject({ platform: "meta",
        before: before.meta, now: month.meta!,
        change: { reach: 320, clicks: 425, results: 200 } });
      expect(rep.spentAed).toBe(2870);
      expect(rep.approvedAed).toBe(3000);
    });
  it("is made once, and the client is told once, in both languages",
    async () => {
      const r = await seeded();
      await r.jobs("2027-01-02T05:00:00.000Z");
      expect(await r.jobs("2027-01-04T05:00:00.000Z")).toEqual([]);
      const told = (await r.msgs()).filter((m) => m.en.includes("first month"));
      expect(told).toHaveLength(1);
      expect(told[0]!.en).toContain(
        "4,200 people reached (before 1,000; up 320%)");
      expect(told[0]!.en).toContain("AED 2,870 of the AED 3,000 you approved");
      expect(told[0]!.ar).toContain("4,200");
      expect(plainProblems(told[0]!.en)).toEqual([]);
      expect(told[0]!.en).not.toMatch(/fee|price|because of|thanks to/i);
    });
  it("shows no earlier figure where none was read, and invents none",
    async () => {
      const r = await seeded({ baseline: { meta: before.meta } });
      await r.jobs("2027-01-02T05:00:00.000Z");
      const m = (await r.msgs()).find((x) => x.en.includes("first month"))!;
      expect(m.en).toMatch(/TikTok: 3,000 people reached \(before -; new\)/);
      expect(m.en).toContain("Where earlier figures are missing");
    });
  it("a platform with no earlier reach shows new, never infinity",
    async () => {
      const r = await seeded({ baseline: { meta: T(0, 0, 0, 0),
        tiktok: before.tiktok } });
      await r.jobs("2027-01-02T05:00:00.000Z");
      const m = (await r.msgs()).find((x) => x.en.includes("first month"))!;
      expect(m.en).toContain("4,200 people reached (before 0; new)");
      expect(m.en).not.toMatch(/Infinity|NaN/);
    });
  it("leaves no record when a read fails, so the next pass tries again",
    async () => {
      const r = await seeded();
      r.ports.run.totals = async () => { throw new Error("no answer"); };
      expect((await r.jobs("2027-01-02T05:00:00.000Z"))[0]!.state)
        .toBe("retrying");
      expect(await r.records.get(REPORT, KEY)).toBeUndefined();
      r.ports.run.totals = async (_c, _o, x) => month[x]!;
      expect((await r.jobs("2027-01-03T05:00:00.000Z"))[0]!.state)
        .toBe("done");
    });
  it("words a decline as a decline", () => {
    const w = reportWords({ client: C, order: ORDER, from: "2026-12-01",
      to: "2026-12-30", before: { from: "2026-11-01", to: "2026-11-30" },
      rows: [{ platform: "google", before: T(0, 200, 20, 2),
        now: T(900, 150, 12, 1), change: { reach: -25, clicks: -40,
          results: -50 } }], spentAed: 900, approvedAed: 3000,
      pausedAt: [], madeAt: START });
    expect(w.en).toContain("down 25%");
    // what stands for "before" is all the account ran, not ads of ours
    expect(w.en).toContain("whole ad account");
    expect(w.ar).toContain("انخفاض 25%");
  });
});

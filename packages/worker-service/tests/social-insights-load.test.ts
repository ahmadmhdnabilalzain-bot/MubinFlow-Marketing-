// The insights sync and the making load (LEDGER 4wm): a daily read of
// Zernio's best times on a stub (no live call), and the work units of
// the months still being made, which the capacity check reads.
import { describe, expect, it } from "vitest";
import type { BestSlot } from "@payroll/marketing-connect-zernio";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { JOBS } from "../src/jobs-table";
import {
  bestHoursOf, insightsJobs, type InsightsPorts,
} from "../src/social-insights";
import { queueLoad } from "../src/social-load";
import { capacityOf } from "../src/social-window";
import { MIX1, MIX2 } from "./social-month-kit";

const slot = (hour: number, avg: number, n: number): BestSlot =>
  ({ day_of_week: 2, hour, avg_engagement: avg, post_count: n });
const ENOUGH = [slot(16, 9, 8), slot(9, 5, 6), slot(5, 1, 6)];

function rig(slots: Record<string, BestSlot[] | Error>) {
  const records = memoryRecords();
  const calls: string[] = [];
  const ports: InsightsPorts = { orders: async () => ["s1", "s2"],
    account: async () => ({ profileId: "prof-1",
      platforms: Object.keys(slots) }),
    bestTime: async (_p, platform) => { calls.push(platform);
      const v = slots[platform]!;
      if (v instanceof Error) throw v;
      return v; } };
  const e = { records, ports: { insightsSync: ports },
    settings: SERVICE_DEFAULTS, owner: "t" } as never;
  const row = JOBS.find((j) => j.id === "social-insights")!;
  return { records, calls,
    run: (at: string) => insightsJobs(e, row, "c1", at, "Asia/Dubai") };
}

describe("the daily insights sync", () => {
  it("writes the best Gulf hours of each platform with enough posts, "
    + "from the stub", async () => {
    const r = rig({ instagram: ENOUGH, tiktok: [slot(3, 5, 4)] });
    await r.run("2026-12-21T05:00:00Z");
    const best = await bestHoursOf(r.records, "c1", "s1");
    expect(best).toEqual({ instagram: ["20:00", "13:00"] });
  });
  it("reads once a day, not on every tick", async () => {
    const r = rig({ instagram: ENOUGH });
    await r.run("2026-12-21T05:00:00Z");
    await r.run("2026-12-21T09:00:00Z");
    expect(r.calls).toHaveLength(1);
    await r.run("2026-12-22T05:00:00Z");
    expect(r.calls).toHaveLength(2);
  });
  it("planted: a platform that fails keeps its earlier hours and the "
    + "fault is recorded", async () => {
    const ok = rig({ instagram: ENOUGH });
    await ok.run("2026-12-21T05:00:00Z");
    const down = rig({ instagram: new Error("analytics failed: 503") });
    await down.records.put("social-insights", "c1", { syncedOn:
      "2026-12-20", hours: { instagram: ["20:00", "13:00"] }, faults: {} });
    const ran = await down.run("2026-12-21T05:00:00Z");
    expect(ran[0]!.state).toBe("retrying");
    expect(await bestHoursOf(down.records, "c1"))
      .toEqual({ instagram: ["20:00", "13:00"] });
  });
  it("does nothing where the host has no insights door", async () => {
    const e = { records: memoryRecords(), ports: {}, settings: {},
      owner: "t" } as never;
    expect(await insightsJobs(e, JOBS[0]!, "c1", "2026-12-21T05:00:00Z",
      "Asia/Dubai")).toEqual([]);
  });
});

describe("the making load (4wn)", () => {
  const rec = (over: object) => ({ step: "paid", since: "x", pieces: [],
    making: { paidAt: "2026-12-21T08:00:00Z", deadline: "d", total: 30,
      made: 0 }, ...over });
  it("counts the work of months still being made, not shown ones, nor "
    + "the order asking", async () => {
    const r = memoryRecords();
    await r.put("social-order", "a/1", rec({ mix: MIX2 }));
    await r.put("social-order", "b/1", rec({ mix: MIX1 }));
    await r.put("social-order", "c/1", rec({ mix: MIX1, making: {
      paidAt: "x", deadline: "d", total: 12, made: 12, shownAt: "y" } }));
    await r.put("social-order", "d/1", rec({ mix: MIX1, closed: true }));
    const all = await queueLoad(r, "none/0", 12);
    // package 2 default split: 6 + 9 + 12 + 36 = 63; package 1: 3 + 4.5
    // + 6 + 18 = 31.5
    expect(all).toEqual({ ahead: 94.5, perHour: 12 });
    expect((await queueLoad(r, "a/1", 12)).ahead).toBe(31.5);
  });
  it("a month part made counts only what is left", async () => {
    const r = memoryRecords();
    await r.put("social-order", "a/1", rec({ pieces: [
      { id: "p1", form: "cinematic", check: "passed" },
      { id: "p2", form: "cinematic", check: "todo" },
      { id: "p3", form: "static", check: "todo" }] }));
    expect((await queueLoad(r, "x/0")).ahead).toBe(7);
  });
  it("feeds the capacity check: a long queue moves the first day",
    async () => {
      const r = memoryRecords();
      for (let i = 0; i < 6; i++) {
        await r.put("social-order", `k${i}/1`, rec({ mix: MIX2 }));
      }
      const load = await queueLoad(r, "new/1", 12);
      const c = capacityOf("2026-12-21T08:00:00.000Z", MIX2, load);
      expect(c.ok).toBe(false);
      const empty = await queueLoad(memoryRecords(), "new/1", 12);
      expect(capacityOf("2026-12-21T08:00:00.000Z", MIX2, empty).ok)
        .toBe(true);
    });
});

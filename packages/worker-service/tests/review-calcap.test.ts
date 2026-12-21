// Review of the social calendar and the capacity work (W-REVIEW,
// scope calcap): each test shows one bug found reading the code cold.
import { describe, expect, it } from "vitest";
import type { BestSlot } from "@payroll/marketing-connect-zernio";
import { cleanDisk, planClean, type DiskPorts, type WorkFile }
  from "../src/disk-clean";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS, serviceSettings } from "../src/settings";
import { firstDayFault, timeFor } from "../src/social-calendar";
import { insightsJobs, type InsightsPorts }
  from "../src/social-insights";

const mins = (t: string) => Number(t.slice(0, 2)) * 60
  + Number(t.slice(3, 5));

describe("review: the first day", () => {
  it("refuses a date that is not on the calendar", () => {
    const floor = "2026-12-21T10:00:00.000Z";
    for (const d of ["2027-02-31", "2027-04-31", "2027-02-29"]) {
      expect(firstDayFault(d, floor, true)).not.toBeNull();
    }
    expect(firstDayFault("2028-02-29", floor, true)).toBeNull();
  });
});

describe("review: the quiet Friday late morning", () => {
  it("never lands in 10:00-13:00 on a Friday, any platform or hours",
    () => {
      const fri = "2026-12-25";
      for (const p of ["instagram", "linkedin", "x", "facebook",
        "tiktok", "youtube", "snapchat", "pinterest", "threads"]) {
        for (let i = 0; i < 10; i++) {
          const t = timeFor(p, fri, i);
          expect(mins(t) >= 600 && mins(t) < 780, `${p} ${i} ${t}`)
            .toBe(false);
        }
      }
      const t = timeFor("instagram", fri, 1, { instagram: ["09:00",
        "12:00"] });
      expect(mins(t) >= 600 && mins(t) < 780).toBe(false);
    });
});

describe("review: the insights sync", () => {
  const slot = (hour: number, avg: number, n: number): BestSlot =>
    ({ day_of_week: 2, hour, avg_engagement: avg, post_count: n });
  const ENOUGH = [slot(16, 9, 8), slot(9, 5, 6), slot(5, 1, 6)];

  it("reads the platforms of every order of a client", async () => {
    const records = memoryRecords();
    const calls: string[] = [];
    const ports: InsightsPorts = { orders: async () => ["s1", "s2"],
      account: async (_c, o) => ({ profileId: "p",
        platforms: o === "s1" ? ["instagram"] : ["tiktok"] }),
      bestTime: async (_p, platform) => { calls.push(platform);
        return ENOUGH; } };
    const e = { records, ports: { insightsSync: ports },
      settings: SERVICE_DEFAULTS, owner: "t" } as never;
    const row = JOBS.find((j) => j.id === "social-insights")!;
    await insightsJobs(e, row, "c1", "2026-12-21T05:00:00.000Z",
      "Asia/Dubai");
    expect(calls.sort()).toEqual(["instagram", "tiktok"]);
  });
});

describe("review: the settings", () => {
  it("stores no figure the service does not know", () => {
    const s = serviceSettings({ bogus: 5 } as never);
    expect(Object.keys(s).sort()).toEqual(Object.keys(SERVICE_DEFAULTS)
      .sort());
  });
});

describe("review: the disk clean", () => {
  const f = (path: string, month: string, bytes = 100): WorkFile =>
    ({ path, month, kind: "take", bytes, stored: true });
  const ports = (files: WorkFile[], months: { month: string;
    approvedAt: string | null }[], gone: string[]): DiskPorts => ({
    files: async () => files, months: async () => months,
    usedBytes: async () => 0,
    store: async (_c, x) => ({ ok: true, bytes: x.bytes }),
    remove: async (_c, p) => {
      if (gone.includes(p)) throw new Error("already gone");
      gone.push(p);
    } });

  it("a month listed twice is moved once", async () => {
    const gone: string[] = [];
    const months = [{ month: "2026-01", approvedAt: "2026-02-01T00:00:00Z" },
      { month: "2026-01", approvedAt: "2026-02-01T00:00:00Z" }];
    const r = await cleanDisk("c", ports([f("a", "2026-01")], months,
      gone), { dryRun: false, keepMonths: 0 });
    expect(r.moved).toBe(1);
    expect(r.failed).toEqual([]);
  });

  it("a month with an open (unapproved) row keeps its files", () => {
    const months = [{ month: "2026-01", approvedAt: "2026-02-01T00:00:00Z" },
      { month: "2026-01", approvedAt: null }];
    const p = planClean([f("a", "2026-01")], months, 0, { keepMonths: 0 });
    expect(p.move).toEqual([]);
  });

  it("a keep count that is not a number cannot move every month", () => {
    const months = ["01", "02", "03", "04", "05", "06", "07"].map((m) =>
      ({ month: `2026-${m}`, approvedAt: `2026-${m}-28T00:00:00Z` }));
    const files = months.map((m) => f(`p${m.month}`, m.month));
    const p = planClean(files, months, 0, { keepMonths: Number.NaN });
    expect(p.move.length).toBe(2);
  });
});

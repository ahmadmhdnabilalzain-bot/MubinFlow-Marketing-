import { describe, expect, it } from "vitest";
import { dueSlot, JOBS } from "../src/jobs-table";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import type { JobState } from "../src/jobs";
import {
  addClient, fakeJobs, jobsOnly, movingClock, open, operatorItems,
} from "./kit";

const row = (id: string) => JOBS.find((j) => j.id === id)!;
// 2026-12-07 is a Monday; the Gulf is four hours ahead of UTC
const gulf = (d: string, h: number) => new Date(Date.parse(
  `${d}T00:00:00Z`) + (h - 4) * 3_600_000).toISOString();

describe("the table of jobs", () => {
  it("a daily read is due from its hour of the client's own day", () => {
    expect(dueSlot(row("read-day"), gulf("2026-12-07", 5.5), "Asia/Dubai"))
      .toBeNull();
    expect(dueSlot(row("read-day"), gulf("2026-12-07", 6), "Asia/Dubai"))
      .toBe("2026-12-07");
    // the same instant is the day before in Los Angeles, in the evening
    expect(dueSlot(row("read-day"), gulf("2026-12-07", 6),
      "America/Los_Angeles")).toBe("2026-12-06");
  });
  it("the weekly watch belongs to its Monday, made up later", () => {
    expect(dueSlot(row("trend-watch"), gulf("2026-12-07", 6.9),
      "Asia/Dubai")).toBeNull();
    expect(dueSlot(row("trend-watch"), gulf("2026-12-07", 7),
      "Asia/Dubai")).toBe("2026-12-07");
    expect(dueSlot(row("trend-watch"), gulf("2026-12-10", 9),
      "Asia/Dubai")).toBe("2026-12-07");
  });
  it("the quarterly study belongs to its quarter", () => {
    expect(dueSlot(row("rival-study"), gulf("2026-12-07", 9), "Asia/Dubai"))
      .toBe("2026-Q4");
    expect(dueSlot(row("rival-study"), gulf("2027-01-01", 4), "Asia/Dubai"))
      .toBeNull();
    expect(dueSlot(row("rival-study"), gulf("2027-01-01", 5), "Asia/Dubai"))
      .toBe("2027-Q1");
  });
  it("an unknown zone is read as the Gulf, never throws", () => {
    expect(dueSlot(row("read-day"), gulf("2026-12-07", 7), "Nowhere/Land"))
      .toBe("2026-12-07");
  });
});

// longer than any old ceiling: the team reads it whole
const LONG = `the reader refused ${"because ".repeat(60)}of-the-end`;

describe("the jobs, run by the service", () => {
  it("a daily read happens at its hour, once, for the day before",
    async () => {
      const c = movingClock(gulf("2026-12-07", 5));
      const p = await open({ clock: c.clock });
      await addClient(p, "demo-bakery");
      const j = fakeJobs();
      const s = createService({ host: jobsOnly(p), jobs: j.ports,
        records: memoryRecords() });
      await s.tick();
      expect(j.calls.day).toEqual([]);
      c.minutes(65);
      await s.tick();
      expect(j.calls.day).toEqual(["demo-bakery instagram 2026-12-06",
        "demo-bakery tiktok 2026-12-06"]);
      c.hours(3);
      await s.tick();
      expect(j.calls.day.length).toBe(2);
      c.hours(24);
      await s.tick();
      expect(j.calls.day.length).toBe(4);
      expect(j.calls.day[2]).toContain("2026-12-07");
      await p.close();
    }, 60_000);

  it("a post is read at 1, 24 and 72 hours, each once", async () => {
    const c = movingClock(gulf("2026-12-07", 10));
    const p = await open({ clock: c.clock });
    await addClient(p, "demo-bakery");
    const out = gulf("2026-12-07", 9);
    const j = fakeJobs(() => ({ ok: true }), [{ post: "post-1",
      platform: "instagram", publishedAt: out }]);
    const s = createService({ host: jobsOnly(p), jobs: j.ports,
      records: memoryRecords() });
    c.hours(70);
    await s.tick();
    // the 1-hour and 24-hour marks are due; the 72-hour one is not
    expect(j.calls.post).toHaveLength(2);
    c.hours(3);
    await s.tick();
    await s.tick();
    expect(j.calls.post).toHaveLength(3);
    expect(new Set(j.calls.post)).toEqual(new Set(["demo-bakery post-1"]));
    await p.close();
  }, 60_000);

  it("a job that fails is tried again later, and reported at the third",
    async () => {
      const c = movingClock(gulf("2026-12-07", 8));
      const p = await open({ clock: c.clock });
      await addClient(p, "demo-bakery");
      // a job that is no reading (readings.test.ts has those)
      const runs: string[] = [];
      const j = fakeJobs();
      j.ports.cleanDisk = async (_c, slot) => {
        runs.push(slot);
        return { ok: false, code: "failed", message: LONG };
      };
      const rec = memoryRecords();
      const s = createService({ host: jobsOnly(p), jobs: j.ports,
        records: rec });
      const state = () => rec.get<JobState>("job-state",
        "demo-bakery/disk-clean");
      await s.tick();
      expect(runs.length).toBe(1);
      expect((await state())?.state).toBe("retrying");
      c.minutes(10);
      await s.tick();
      expect(runs.length).toBe(1);
      c.minutes(10);
      await s.tick();
      expect(runs.length).toBe(2);
      expect((await state())?.nextTryAt).toBe(
        new Date(Date.parse(c.at()) + 60 * 60_000).toISOString());
      expect(await operatorItems(p)).toBe(0);
      c.minutes(61);
      await s.tick();
      expect(runs.length).toBe(3);
      const last = await state();
      expect(last?.state).toBe("gave-up");
      expect(last?.lastError).toContain("refused");
      const filed = await rec.get<{ reasons: string[] }>("senior-queue",
        `demo-bakery/triage/disk-clean/${last?.slot}`);
      expect(filed?.reasons[0]).toContain(LONG);
      expect(await operatorItems(p)).toBe(0);
      const t = await rec.get<{ seat: string }>("triage",
        `demo-bakery/disk-clean/${last?.slot}`);
      expect(t?.seat).toBe("operations-manager");
      const told = await queuedMessages(rec, "demo-bakery");
      expect(told.length).toBe(1);
      expect(told[0]!.en).toContain("in about 1 hour");
      expect(told[0]!.en).not.toMatch(/\d{4}-\d{2}-\d{2}|\bdays?\b/);
      expect((t as { expectedMinutes?: number } | undefined)
        ?.expectedMinutes).toBe(60);
      c.hours(5);
      await s.tick();
      expect(runs.length).toBe(3);
      await p.close();
    }, 60_000);

  it("a platform that is not connected is not a failure", async () => {
    const c = movingClock(gulf("2026-12-07", 8));
    const p = await open({ clock: c.clock });
    await addClient(p, "demo-bakery");
    const j = fakeJobs((w) => w === "day" ? { ok: false,
      code: "not-connected", message: "no access yet" } : { ok: true });
    const rec = memoryRecords();
    const s = createService({ host: jobsOnly(p), jobs: j.ports,
      records: rec });
    await s.tick();
    const st = await rec.get<JobState>("job-state", "demo-bakery/read-day");
    expect(st?.state).toBe("not-connected");
    expect(st?.failures).toBe(0);
    expect(await operatorItems(p)).toBe(0);
    await p.close();
  }, 60_000);
});

// A platform never read: one days-not-read alarm for the client and the
// platform, keyed by its first missed day, kept up to date as the run
// grows, sent up once if nobody answers, and closed when a day is read.
import { describe, expect, it } from "vitest";
import {
  marketingFigureSteps, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { escalateAlarms, figuresJobs } from "../src";
import { dayPlus } from "../src/figures-time";

const C = "demo-bakery";
const at = (day: string, h = 3) => `${day}T0${h}:00:00.000Z`;

function rig() {
  const store = marketingMemoryStore();
  const t = { now: at("2026-11-02"), readable: false };
  const read = async (_c: string, i: any) => t.readable
    ? { ok: true as const, answer: { asData: true as const,
      platform: i.platform, data: { days: [{ day: i.from, figures: {
        reach: 5 } }] } } }
    : { ok: false as const, code: "operation-not-offered" as const,
      message: "no page answers it" };
  const deps = { store, read: read as never, now: async () => t.now };
  return { store, t, deps, j: figuresJobs(deps) };
}

const alarms = async (store: any) => {
  const l = await store.list(C, "alarm");
  return (l.ok ? l.records : []).map((r: any) => r.record);
};

describe("days not read", () => {
  it("raises one alarm in thirty days, under the first missed day",
    async () => {
      const { store, t, j } = rig();
      for (let i = 0; i < 30; i++) {
        const d = dayPlus("2026-11-01", i);
        t.now = at(dayPlus(d, 1));
        await j.readDay(C, "instagram", d);
        await j.readDay(C, "tiktok", d);
      }
      const a = (await alarms(store)).filter((x: any) =>
        x.kind === "days-not-read");
      expect(a.map((x: any) => x.subject).sort()).toEqual([
        "instagram/2026-11-01", "tiktok/2026-11-01"]);
      // the figures say how long the run has grown
      expect(a[0].figures).toContain("30 days");
      expect(a.every((x: any) => x.closedAt === undefined)).toBe(true);
    });
  it("sends an unanswered one up once, and only once", async () => {
    const { store, t, deps, j } = rig();
    for (let i = 0; i < 5; i++) {
      t.now = at(dayPlus("2026-11-02", i));
      await j.readDay(C, "instagram", dayPlus("2026-11-01", i));
    }
    // the day after its time ran out, the daily read sent it up
    const first = (await alarms(store))[0];
    expect(first.escalatedTo).toBe("operations-manager");
    expect(first.escalatedAt).toBeTruthy();
    // sent up as a talk that waits for the operations manager
    const talks = async () => {
      const l = await deps.store.list(C, "consult");
      return l.ok ? l.records.map((r: any) => r.record) : [];
    };
    expect(await talks()).toMatchObject([{ asker: "account-manager",
      to: "operations-manager", state: "open" }]);
    t.now = at("2026-11-12");
    expect(await escalateAlarms(deps, C)).toBe(0);
    t.now = at("2026-11-20");
    await j.readDay(C, "instagram", "2026-11-12");
    expect(await escalateAlarms(deps, C)).toBe(0);
    expect((await alarms(store))[0].escalatedAt).toBe(first.escalatedAt);
  });
  it("closes when a day is read, and a later run is a new alarm",
    async () => {
      const { store, t, j } = rig();
      for (let i = 0; i < 4; i++) {
        t.now = at(dayPlus("2026-11-02", i));
        await j.readDay(C, "instagram", dayPlus("2026-11-01", i));
      }
      expect((await alarms(store)).filter((x: any) =>
        x.closedAt === undefined)).toHaveLength(1);
      t.readable = true;
      t.now = at("2026-11-07");
      await j.readDay(C, "instagram", "2026-11-05");
      const closed = await alarms(store);
      expect(closed).toHaveLength(1);
      expect(closed[0].closedAt).toBeTruthy();
      // this one was sent up, so its talk still waits for the operations
      // manager's own words: the cause going away is no answer
      expect(await marketingFigureSteps(store, C, "2026-11", at("2026-11-08")))
        .toMatchObject([{ by: "operations-manager" }]);
      t.readable = false;
      for (let i = 0; i < 4; i++) {
        t.now = at(dayPlus("2026-11-08", i));
        await j.readDay(C, "instagram", dayPlus("2026-11-06", i));
      }
      const all = await alarms(store);
      expect(all.map((x: any) => x.subject).sort()).toEqual([
        "instagram/2026-11-01", "instagram/2026-11-06"]);
      expect(all.filter((x: any) => x.closedAt === undefined))
        .toHaveLength(1);
    });
});

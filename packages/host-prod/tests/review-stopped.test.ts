// Review of the alerts and holds: an alert is once for each time work
// stops, never once for ever; a held service stays noted beside another.
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { createService, fileRecords, queuedMessages, SPLIT } from
  "@payroll/marketing-worker-service";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pgRecords } from "../src/kv";
import { holdOrders } from "../src/outside-tools";
import { serviceHost, serviceJobs } from "../src/service-host";
import { socialActRecords } from "../src/social-ports";
import { unitStopped, walkBlocked, walkEnded } from "../src/stopped";
import { freshDb, hand, host } from "./kit";

const C = "walk-bakery";
const PERIOD = "2026-12-07-30d";
type H = Awaited<ReturnType<typeof host>>;
const clocked = async () => {
  const now = hand();
  return { now, h: await host(await freshDb(), { now }) };
};
const budget = async (h: H, period: string) => {
  const w = await h.ports.store.create(C, "period-budget", { ...
    marketingFixture("period-budget"), client: C, period } as never);
  if (!w.ok) throw new Error(w.message);
};
const alerts = async (h: H) => (await h.alerts.book.list())
  .filter((a) => a.rule === "work-stopped");
const said = async (h: H) => (await queuedMessages(
  pgRecords(h.db, h.time.iso), C)).map((m) => m.en);
const told = async (h: H) => (await said(h)).length;

describe("a missing scope", () => {
  it("is alerted again when it goes missing after a recovery", async () => {
    const { h, now } = await clocked();
    await budget(h, PERIOD);
    const stuck = async (period: string) => {
      for (let i = 0; i < 5; i++) {
        await walkBlocked(h, C, period);
        now.add(10 * 60_000);
      }
    };
    await stuck(PERIOD);
    expect(await alerts(h)).toHaveLength(1);
    const scope = { ...marketingFixture("scope"), client: C,
      period: PERIOD };
    expect((await h.ports.store.create(C, "scope", scope as never)).ok)
      .toBe(true);
    await walkBlocked(h, C, PERIOD);
    // the block is lifted, nothing has run: not yet said to move again
    expect(await told(h)).toBe(1);
    await walkEnded(h, C);
    await stuck("2027-01-06-30d");
    expect(await alerts(h)).toHaveLength(2);
    // two stops, and between them that the work moves again
    expect((await said(h)).map((t) => /moving again/.test(t)).sort())
      .toEqual([false, false, true]);
    await h.close();
  });
  it("raises nothing before the client's own period starts", async () => {
    const { h, now } = await clocked();
    await budget(h, "2027-02-01-30d");
    for (let i = 0; i < 6; i++) {
      await walkBlocked(h, C, "2026-12-07-1d");
      now.add(10 * 60_000);
    }
    expect(await alerts(h)).toEqual([]);
    expect(await told(h)).toBe(0);
    await h.close();
  });
});

describe("a client missing a record the walk needs", () => {
  const add = async (h: H, col: string, name: string) => {
    const w = await h.ports.store.create(C, col as never,
      { ...marketingFixture(name), client: C } as never);
    if (!w.ok) throw new Error(`${col}: ${w.message}`);
  };
  it("is alerted once by the service's own ticks, naming it", async () => {
    const { h, now } = await clocked();
    await budget(h, PERIOD);
    await add(h, "profile", "client-profile");
    await add(h, "switch", "switch");
    await add(h, "settings", "client-settings");
    const s = createService({ host: serviceHost(h), jobs: serviceJobs(h),
      records: pgRecords(h.db, h.time.iso), owner: "t" });
    await s.tick();
    expect(await alerts(h)).toEqual([]);
    for (let i = 0; i < 6; i++) { now.add(10 * 60_000); await s.tick(); }
    const team = await alerts(h);
    expect(team).toHaveLength(1);
    expect(team[0]!.message).toContain("content-choice");
    expect(await told(h)).toBe(1);
    await h.close();
  });
  it("is alerted again each time it goes missing", async () => {
    const { h, now } = await clocked();
    await budget(h, PERIOD);
    // opened once: what is missing now was lost on our side
    await h.ports.store.create(C, "switch", { ...marketingFixture(
      "switch"), client: C } as never);
    const host = serviceHost(h);
    const missing = async (why: string | null) => {
      for (let i = 0; i < 5; i++) {
        await host.unreadable!(C, why);
        now.add(10 * 60_000);
      }
    };
    await missing("a record of the client cannot be read");
    await missing(null);
    expect(await alerts(h)).toHaveLength(1);
    // read again is not yet run: nothing says it moves
    expect(await told(h)).toBe(1);
    await walkEnded(h, C);
    await missing("the level or scope cannot be read");
    expect(await alerts(h)).toHaveLength(2);
    // two stops, and between them that the work moves again
    expect((await said(h)).map((t) => /moving again/.test(t)).sort())
      .toEqual([false, false, true]);
    await h.close();
  });
});

describe("a client who never set up", () => {
  it("is alerted to the team, and told nothing", async () => {
    const { h, now } = await clocked();
    await budget(h, PERIOD);
    const host = serviceHost(h);
    for (let i = 0; i < 5; i++) {
      await host.unreadable!(C, "a record of the client cannot be read");
      now.add(10 * 60_000);
    }
    expect(await alerts(h)).toHaveLength(1);
    expect(await told(h)).toBe(0);
    await h.close();
  });
});

describe("work out of tries", () => {
  it("is alerted again when it stops on a later day", async () => {
    const { h, now } = await clocked();
    const u = { client: C, kind: "profile-study",
      payload: { order: "O-1" } } as never;
    await unitStopped(h)(u, "study: no page");
    now.add(40 * 86_400_000);
    await unitStopped(h)(u, "study: no page");
    expect(await alerts(h)).toHaveLength(2);
    expect(await told(h)).toBe(2);
    await h.close();
  });
});

describe("orders held for a missing tool", () => {
  const env = { MARKETING_OUTSIDE_TOOLS: "required" };
  const port = (ids: string[]) => ({
    orders: async (_client: string) => ids });
  const waits = async (h: H) => (await pgRecords(h.db, h.time.iso)
    .list<{ waits: boolean }>("tool-wait", C)).some((x) => x.value.waits);

  it("stay noted when another service of the client runs", async () => {
    const { h } = await clocked();
    await holdOrders(h, "social", port(["o1"]), env,
      async () => [{ tool: "ffmpeg" }]).orders(C);
    await holdOrders(h, "logo", port(["o2"]), env, async () => [])
      .orders(C);
    expect(await waits(h)).toBe(true);
    await h.close();
  });
  it("are no longer noted once there is no order", async () => {
    const { h } = await clocked();
    const lacks = async () => [{ tool: "ffmpeg" }];
    await holdOrders(h, "social", port(["o1"]), env, lacks).orders(C);
    await holdOrders(h, "social", port([]), env, lacks).orders(C);
    expect(await waits(h)).toBe(false);
    await h.close();
  });
});

describe("the client's acts on a social order", () => {
  it("are read from the database, where the app files them", async () => {
    const { h } = await clocked();
    const folder = mkdtempSync(path.join(os.tmpdir(), "acts-"));
    await pgRecords(h.db, h.time.iso).put(SPLIT, "c/o", { motion: 9 });
    await fileRecords(path.join(folder, "service"))
      .put(SPLIT, "c/o", { motion: 1 });
    process.env["MARKETING_RUN_FOLDER"] = folder;
    const r = socialActRecords(h);
    delete process.env["MARKETING_RUN_FOLDER"];
    expect(await r.get(SPLIT, "c/o")).toEqual({ motion: 9 });
    await h.close();
  });
});

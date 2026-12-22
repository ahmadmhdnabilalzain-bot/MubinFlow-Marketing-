// A period with no stored scope: the walk places nothing and the team is
// alerted by the host's own walk; an ended order is left in peace; and
// the week's trend watch is asked again, never lost and never queued to
// fail.
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { queuedMessages, runJobs } from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { BUILD_DONE } from "../src/owner-site";
import { serviceHost } from "../src/service-host";
import { walkBlocked } from "../src/stopped";
import { freshDb, hand, host } from "./kit";

const C = "walk-bakery";
type H = Awaited<ReturnType<typeof host>>;
const clocked = async () => {
  const now = hand();
  return { now, h: await host(await freshDb(), { now }) };
};
const add = async (h: H, col: string, name: string, over: object) => {
  const w = await h.ports.store.create(C, col as never,
    { ...marketingFixture(name), client: C, ...over } as never);
  if (!w.ok) throw new Error(`${col}: ${w.message}`);
};
const alerts = async (h: H) => (await h.alerts.book.list())
  .filter((a) => a.rule === "work-stopped");
const units = async (h: H) => (await h.db.query(
  "select 1 from queue_units where kind = 'agent-run'")).rows.length;

describe("a walk with no scope", () => {
  it("places nothing and alerts our team once", async () => {
    const { h, now } = await clocked();
    const table = await h.operator.costTable({ userId: "u-op", name: "Op",
      role: "operator" }, marketingFixture("cost-table"));
    expect(table).toMatchObject({ ok: true });
    await add(h, "period-budget", "period-budget",
      { period: "2026-12-07-30d" });
    await add(h, "profile", "client-profile", {});
    await h.openClient(C, { userId: "u-owner", name: "Owner",
      role: "client-owner" });
    const s = serviceHost(h, BUILD_DONE);
    for (let i = 0; i < 6; i++) {
      const w = await s.walk({ client: C, period: "2026-12-07-30d",
        owner: "t", maxRuns: 2, parallel: 1 } as never);
      expect(w.ok ? "" : w.message).toContain("no scope stored");
      now.add(10 * 60_000);
    }
    expect(await alerts(h)).toHaveLength(1);
    expect(await units(h)).toBe(0);
    await h.close();
  });
  it("says nothing to a client whose period has ended", async () => {
    const { h, now } = await clocked();
    await add(h, "period-budget", "period-budget",
      { period: "2026-10-01-30d" });
    for (let i = 0; i < 6; i++) {
      await walkBlocked(h, C, "2026-12-07-1d");
      now.add(10 * 60_000);
    }
    expect(await alerts(h)).toEqual([]);
    expect(await queuedMessages(pgRecords(h.db, h.time.iso), C))
      .toEqual([]);
    await h.close();
  });
});

describe("the week's trend watch with no scope yet", () => {
  it("is asked again, never given up, and queued once it can", async () => {
    const { h, now } = await clocked();
    const env = jobsEnv(h, {}, "t");
    const tick = async () => {
      const ran = await runJobs(env, C, h.time.iso());
      now.add(20 * 60_000);
      return ran.filter((r) => r.job.startsWith("trend-watch"));
    };
    const first: string[] = [];
    for (let i = 0; i < 8; i++) {
      first.push(...(await tick()).map((r) => r.state));
    }
    expect(first.length).toBeGreaterThan(3);
    expect(new Set(first)).toEqual(new Set(["not-connected"]));
    expect(await units(h)).toBe(0);
    await add(h, "scope", "scope", { period: "2026-12-07-1d" });
    expect((await tick()).map((r) => r.state)).toEqual(["done"]);
    for (let i = 0; i < 3; i++) expect(await tick()).toEqual([]);
    expect(await units(h)).toBe(1);
    await h.close();
  });
});

// Nothing is retried for ever in silence: a walk with no scope places no
// run, a unit out of tries and a step that keeps failing each tell our
// team once, and a client who waits reads that we are on it.
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { BUILD_DONE, serviceHost } from "../src";
import { pgRecords } from "../src/kv";
import { stepRan, unitStopped } from "../src/stopped";
import { freshDb, host } from "./kit";

const C = "walk-bakery";
const OWNER = { userId: "u-owner", name: "Owner", role: "client-owner" };
const OP = { userId: "u-op", name: "Op", role: "operator" };
const own = (name: string) => ({ ...marketingFixture(name), client: C });
type H = Awaited<ReturnType<typeof host>>;

async function setUp(h: H) {
  const r: any = await h.operator.costTable(OP,
    marketingFixture("cost-table"));
  if (!r.ok) throw new Error(r.message);
  const budget = own("period-budget") as unknown as { period: string };
  for (const [c, rec] of [["period-budget", budget],
    ["profile", own("client-profile")]] as const) {
    const w = await h.ports.store.create(C, c, rec as never);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  }
  await h.openClient(C, OWNER);
  return budget.period;
}

const alerts = async (h: H, rule: string) => (await h.alerts.book.list())
  .filter((a) => a.rule === rule);
const told = async (h: H) => (await queuedMessages(
  pgRecords(h.db, h.time.iso), C)).map((m) => m.en);

describe("a client's walk with no scope stored", () => {
  it("places no run, and after some tries tells the team and the client "
    + "once", async () => {
    let at = Date.UTC(2026, 11, 7, 9);
    const h = await host(await freshDb(), { now: () => at });
    const period = await setUp(h);
    const walk = () => serviceHost(h, BUILD_DONE).walk({ client: C, period,
      owner: "t", parallel: 1, maxRuns: 2 });
    const first = await walk();
    expect(first).toMatchObject({ ok: false });
    expect((first as { message: string }).message).toContain("no scope");
    expect(await alerts(h, "work-stopped")).toEqual([]);
    for (let i = 0; i < 6; i++) { at += 10 * 60_000; await walk(); }
    const q = await h.db.query("select 1 from queue_units where kind = "
      + "'agent-run'");
    expect(q.rows).toHaveLength(0);
    const team = await alerts(h, "work-stopped");
    expect(team).toHaveLength(1);
    expect(team[0]!.message).toContain("no scope is stored");
    expect((await told(h)).filter((m) => /we are working on it/i.test(m)))
      .toHaveLength(1);
    await h.close();
  });
});

describe("work that is out of tries", () => {
  it("is alerted once for one reason, with the reason", async () => {
    const h = await host(await freshDb());
    const unit = (id: string) => ({ id, client: C, kind: "profile-study",
      payload: { order: "O-1" } });
    const stop = unitStopped(h);
    await stop(unit("u-1") as never, "study: the page could not be read 17");
    await stop(unit("u-2") as never, "study: the page could not be read 18");
    const team = await alerts(h, "work-stopped");
    expect(team).toHaveLength(1);
    expect(team[0]!.message).toContain("could not be read");
    expect(await told(h)).toHaveLength(1);
    await h.close();
  });
  it("tells the team of a clock step that fails at every slot", async () => {
    const h = await host(await freshDb());
    for (let i = 0; i < 5; i++) await stepRan(h, "delivery", "no disk",
      "operations-manager");
    expect(await alerts(h, "work-stopped")).toHaveLength(1);
    await stepRan(h, "lessons", "boom", "operations-manager");
    await stepRan(h, "lessons");
    await stepRan(h, "lessons", "boom", "operations-manager");
    await stepRan(h, "lessons", "boom", "operations-manager");
    expect(await alerts(h, "work-stopped")).toHaveLength(1);
    await h.close();
  });
});

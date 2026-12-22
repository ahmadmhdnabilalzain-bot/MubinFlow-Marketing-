import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { serviceJobs } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the trend watch and the rivals' study", () => {
  it("queues the week's trend watch once, as an agent run", async () => {
    const db = await freshDb();
    const h = await host(db);
    const j = serviceJobs(h);
    const scope = { ...marketingFixture("scope"), client: CLIENT,
      period: "2026-12-07-1d" };
    expect((await h.ports.store.create(CLIENT, "scope", scope as never)).ok)
      .toBe(true);
    const a: any = await j.startTrendWatch(CLIENT, "2026-12-07");
    const b: any = await j.startTrendWatch(CLIENT, "2026-12-07");
    expect(a.ok && b.ok).toBe(true);
    const r = await db.query("select payload from queue_units where "
      + "kind = 'agent-run'");
    expect(r.rows).toHaveLength(1);
    const task = (r.rows[0]!.payload as any).task;
    expect(task).toMatchObject({ agent: "trend-analyst",
      artifact: "trend-watch", period: "2026-12-07-1d" });
    await h.close();
  });
  it("queues no run that would fail for want of a scope", async () => {
    const db = await freshDb();
    const h = await host(db);
    const a = await serviceJobs(h).startTrendWatch(CLIENT, "2026-12-07");
    // not done for the week: it is asked again once a scope is stored
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    const r = await db.query("select 1 from queue_units");
    expect(r.rows).toHaveLength(0);
    await h.close();
  });
  it("answers with what it has, never 'not connected' (WL-3)", async () => {
    const h = await host(await freshDb());
    const none: any = await serviceJobs(h).refreshRivals(CLIENT, "2026-Q4");
    expect(none.ok).toBe(true);
    expect(none.note).toContain("gap: no profile");
    const put = await h.ports.store.create(CLIENT, "profile" as never, {
      client: CLIENT, sector: "bakery" } as never);
    if (put.ok) {
      const r: any = await serviceJobs(h).refreshRivals(CLIENT, "2026-Q4");
      expect(r.ok).toBe(true);
      expect(JSON.stringify(r)).not.toContain("not connected");
    }
    await h.close();
  });
});

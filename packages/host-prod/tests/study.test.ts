import { describe, expect, it } from "vitest";
import { serviceJobs } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the trend watch and the rivals' study", () => {
  it("queues the week's trend watch once, as an agent run", async () => {
    const db = await freshDb();
    const h = await host(db);
    const j = serviceJobs(h);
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
  it("says not connected where the maps source has no key", async () => {
    const h = await host(await freshDb());
    const r: any = await serviceJobs(h).refreshRivals(CLIENT, "2026-Q4");
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(r.message).toContain("vendor:google");
    await h.close();
  });
});

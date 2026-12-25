import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { serviceJobs } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the trend watch and the rivals' study", () => {
  const runs = async (db: Awaited<ReturnType<typeof freshDb>>) =>
    (await db.query("select payload from queue_units where "
      + "kind = 'agent-run'")).rows;

  it("queues nothing for a client with no services stored", async () => {
    const db = await freshDb();
    const h = await host(db);
    const a: any = await serviceJobs(h).startTrendWatch(CLIENT,
      "2026-12-07");
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect(await runs(db)).toHaveLength(0);
    await h.close();
  });
  it("queues the week's trend watch once, as an agent run", async () => {
    const db = await freshDb();
    const h = await host(db);
    const scope = { ...marketingFixture("scope") as object,
      client: CLIENT, period: "2026-12-07-1d" };
    const made = await h.ports.store.create(CLIENT, "scope", scope as never);
    expect(made, JSON.stringify(made)).toMatchObject({ ok: true });
    const j = serviceJobs(h);
    const a: any = await j.startTrendWatch(CLIENT, "2026-12-07");
    const b: any = await j.startTrendWatch(CLIENT, "2026-12-07");
    expect(a.ok && b.ok).toBe(true);
    const rows = await runs(db);
    expect(rows).toHaveLength(1);
    const task = (rows[0]!.payload as any).task;
    expect(task).toMatchObject({ agent: "social-media-manager",
      artifact: "trend-watch", period: "2026-12-07-1d" });
    await h.close();
  });
  it("answers with what it has, never 'not connected' (WL-3)", async () => {
    const h = await host(await freshDb());
    const none: any = await serviceJobs(h).refreshRivals(CLIENT, "2026-Q4");
    expect(none.ok).toBe(true);
    expect(none.note).toContain("gap: no profile");
    const put = await h.ports.store.create(CLIENT, "profile", {
      ...marketingFixture("client-profile"), client: CLIENT,
      sector: "bakery" } as never);
    expect(put).toMatchObject({ ok: true });
    const r: any = await serviceJobs(h).refreshRivals(CLIENT, "2026-Q4");
    expect(r.ok).toBe(true);
    expect(r.note ?? "").not.toContain("gap: no profile");
    expect(JSON.stringify(r)).not.toContain("not connected");
    await h.close();
  });
});

// A stop's row is the lost work's own: it closes when that work runs, and
// work to do has a row for its agent as well as an alert.
import { describe, expect, it } from "vitest";
import { serveWorker } from "../src";
import { pgRecords } from "../src/kv";
import {
  unitRan, unitStopped, unitStuck,
} from "../src/stopped";
import { freshDb, host } from "./kit";

type H = Awaited<ReturnType<typeof host>>;
type Row = { seat: string; status: string };
const C = "walk-bakery";
const records = (h: H) => pgRecords(h.db, h.time.iso);
const rows = async (h: H) => (await records(h)
  .list<Row>("senior-queue", `${C}/stopped/`)).map((x) => x.value.status);
const ran = async (h: H, u: object & { kind: string }) => {
  unitRan(h)(u.kind, C, "done", u as never);
  await new Promise((f) => setTimeout(f, 200));
};
const unit = (kind: string, payload: object, key?: string) =>
  ({ id: "u-1", client: C, kind, payload, uniqueKey: key ?? null });

describe("a stopped unit's row", () => {
  it.each([
    ["daily-read", { platform: "instagram" }, { platform: "x" }],
    ["agent-run", { task: { id: "T1", agent: "copywriter" } },
      { task: { id: "T2", agent: "copywriter" } }],
  ])("of %s stays open when other work runs", async (kind, lost, other) => {
    const h = await host(await freshDb());
    await unitStopped(h)(unit(kind, lost), "boom");
    await ran(h, unit(kind, other));
    expect(await rows(h)).toEqual(["open"]);
    await ran(h, unit(kind, lost));
    expect(await rows(h)).toEqual(["cleared"]);
    await h.close();
  });

  it("of a job that redoes the whole closes at its next run", async () => {
    const h = await host(await freshDb());
    await unitStopped(h)(unit("due-action", {}, "due:1"), "boom");
    await ran(h, unit("due-action", {}, "due:2"));
    expect(await rows(h)).toEqual(["cleared"]);
    await h.close();
  });

  it("is closed by the worker loop when that work runs", async () => {
    const h = await host(await freshDb());
    const payload = { post: "P1", mark: "72h" };
    await unitStopped(h)(unit("post-read", payload), "boom");
    h.queue.handlers["post-read"] = { plan: () => ({ needs: [],
      costCeilingMicros: 0 }), run: async () => ({ ok: true, done: true }) };
    await h.queue.enqueue({ client: C, kind: "post-read", payload });
    const stop = new AbortController();
    const run = serveWorker(h, stop.signal);
    await expect.poll(() => rows(h), { timeout: 20_000 })
      .toEqual(["cleared"]);
    stop.abort();
    await run;
    await h.close();
  }, 60_000);
});

describe("an alert", () => {
  it("names an agent, and work to do has a row", async () => {
    let at = Date.UTC(2026, 11, 7, 9);
    const h = await host(await freshDb(), { now: () => at });
    await h.ports.store.create(C, "period-budget", { client: C,
      period: "2026-12-01/2026-12-31" } as never);
    await unitStuck(h)({ id: "u-9", client: C, kind: "post-read" }, "disk");
    expect((await records(h).get<Row>("senior-queue",
      `${C}/stopped/unwritten-u-9`))?.seat).toBe("marketing-analyst");
    const alerts = await h.alerts.book.list();
    expect(alerts.map((a) => a.agent)).toEqual(["marketing-analyst"]);
    await h.close();
  });
});

describe("the store itself", () => {
  it("takes no team row of a stranger, by any road in", async () => {
    const h = await host(await freshDb());
    const bad = { seat: "ghost-agent", client: C, status: "open" };
    const r = records(h);
    await expect(r.put("senior-queue", `${C}/a`, bad))
      .rejects.toThrow("not one of the agents");
    await expect(r.putIfAbsent("senior-queue", `${C}/b`, bad))
      .rejects.toThrow("not one of the agents");
    await expect(r.put("senior-queue", `${C}/c`, { client: C }))
      .rejects.toThrow("not one of the agents");
    await h.close();
  });

  it("still takes an old row that names no seat", async () => {
    const h = await host(await freshDb());
    await h.db.query("insert into host_kv values ('svc/senior-queue', $1, "
      + "$2, $3)", [`${C}/old`, '{"status":"open"}', h.time.iso()]);
    await records(h).put("senior-queue", `${C}/old`, { status: "done" });
    expect((await records(h).get<Row>("senior-queue", `${C}/old`))?.status)
      .toBe("done");
    await h.close();
  });
});

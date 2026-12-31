// Every task of the host has one of the agents (owner's order, task 4):
// its rows name one, a unit of an unknown agent is refused, a row of a
// stop is over once the work runs, and an old row is still worked.
import { describe, expect, it } from "vitest";
import { SITE_HOUR, keep } from "../src/form-overflow";
import { pgRecords } from "../src/kv";
import { stepRan, unitRan, unitStopped } from "../src/stopped";
import { finishItem, listQueue, takeItem } from "../src/team-queue";
import { freshDb, host } from "./kit";

type H = Awaited<ReturnType<typeof host>>;
type Row = { seat: string; status: string };
const records = (h: H) => pgRecords(h.db, h.time.iso);
const row = (h: H, key: string) => records(h).get<Row>("senior-queue", key);
const CLIENT = "walk-bakery";

describe("the task doors of the host", () => {
  it("a busy form's row names an agent", async () => {
    const h = await host(await freshDb());
    for (let i = 0; i <= SITE_HOUR; i += 1) {
      await keep(h, "site-1", `e${i}`, `ip${i}`, { client: CLIENT } as never);
    }
    const [filed] = await records(h).list<Row>("senior-queue", CLIENT);
    expect(filed?.value.seat).toBe("web-developer");
    await h.close();
  });

  it("an agent run out of tries reaches its task's agent", async () => {
    const h = await host(await freshDb());
    const u = { client: CLIENT, kind: "agent-run",
      payload: { task: { id: "T1", agent: "copywriter" } } };
    await unitStopped(h)(u, "boom");
    const key = `${CLIENT}/stopped/agent-run-T1`;
    expect(await row(h, key)).toMatchObject({ seat: "copywriter" });
    unitRan(h)("agent-run", CLIENT, "done", u as never);
    await expect.poll(async () => (await row(h, key))?.status)
      .toBe("cleared");
    await h.close();
  });

  it("a step that runs again clears its row", async () => {
    const h = await host(await freshDb());
    for (let i = 0; i < 3; i += 1) {
      await stepRan(h, "threads", "broken", "social-media-manager");
    }
    expect((await row(h, "host/stopped/threads"))?.status).toBe("open");
    await stepRan(h, "threads");
    expect((await row(h, "host/stopped/threads"))?.status).toBe("cleared");
    await h.close();
  });

  it("the queue takes no unit of an unknown agent", async () => {
    const h = await host(await freshDb());
    await expect(h.queue.enqueue({ client: CLIENT, kind: "agent-run",
      payload: { task: { agent: "ghost-agent" } } }))
      .rejects.toThrow("not one of the agents");
    await expect(h.queue.enqueue({ client: CLIENT, kind: "agent-run" }))
      .rejects.toThrow("not one of the agents");
    await h.close();
  });

  it("a row filed before rows named an agent is worked", async () => {
    const h = await host(await freshDb());
    const at = h.time.iso(), id = `${CLIENT}/old`;
    // as main stored it: no seat, and past the door of today
    await h.db.query("insert into host_kv values ('svc/senior-queue', $1, "
      + "$2, $3)", [id, JSON.stringify({ client: CLIENT, kind: "piece-left",
      status: "open", at, reasons: ["old"] }), at]);
    expect((await listQueue(records(h)))[0]?.id).toBe(id);
    const who = { id: "p1", name: "Sara" };
    expect(await takeItem(records(h), id, who, at)).toEqual({ ok: true });
    expect(await finishItem(records(h), id, who, "done", at))
      .toEqual({ ok: true });
    await h.close();
  });
});

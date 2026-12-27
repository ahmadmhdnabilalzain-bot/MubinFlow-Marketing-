// A unit held for anything but payment, and a mail given up, each have one
// row for the team; its answer wakes them.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { heldDoors } from "../src/held-doors";
import { CLIENT, freshDb, hand, host } from "./kit";

async function rig() {
  const db = await freshDb();
  const h = await host(db, { now: hand(undefined, 50) });
  const rows = async (client: string) => {
    const l = await h.ports.store.list(client, "alarm");
    return l.ok ? l.records.map((r) => r.record)
      .filter((a) => !a.closedAt) : [];
  };
  const answer = async (client: string) => {
    for (const a of await rows(client)) {
      const r = await marketingAnswerAlarm(h.ports.store, client, a.kind,
        a.subject, h.time.iso(), "account-manager",
        { kind: "action", words: "go on" });
      expect(r.ok, r.ok ? "" : r.why).toBe(true);
    }
  };
  return { db, h, rows, answer };
}

describe("the doors of what was given up", () => {
  it("a held unit: one row, and the answer lets it go", async () => {
    const r = await rig();
    await r.h.queue.enqueue({ client: CLIENT, kind: "agent-run",
      key: "k1", payload: {} });
    await r.db.query("update queue_units set state = 'held', "
      + "held_reason = 'no seat is left' where unique_key = 'k1'");
    await heldDoors(r.h);
    await heldDoors(r.h);
    expect(await r.rows(CLIENT)).toHaveLength(1);
    await r.answer(CLIENT);
    await heldDoors(r.h);
    expect((await r.db.query("select state from queue_units where "
      + "unique_key = 'k1'")).rows[0]!.state).toBe("queued");
    expect(await r.rows(CLIENT)).toHaveLength(0);
  });

  it("a payment hold has no row here", async () => {
    const r = await rig();
    await r.h.queue.enqueue({ client: CLIENT, kind: "agent-run",
      key: "k2", payload: {} });
    await r.db.query("update queue_units set state = 'held', "
      + "held_reason = 'payment: not paid' where unique_key = 'k2'");
    await heldDoors(r.h);
    expect(await r.rows(CLIENT)).toHaveLength(0);
  });

  it("a mail given up: one row, and the answer queues it again",
    async () => {
      const r = await rig();
      await r.db.query("insert into host_kv values ('mail-done', 'm1', "
        + "'failed', $1)", [r.h.time.iso()]);
      await heldDoors(r.h);
      await heldDoors(r.h);
      expect(await r.rows(r.h.config.holder)).toHaveLength(1);
      await r.answer(r.h.config.holder);
      await heldDoors(r.h);
      expect((await r.db.query("select * from host_kv where area = "
        + "'mail-done' and key = 'm1'")).rows).toHaveLength(0);
      expect(await r.rows(r.h.config.holder)).toHaveLength(0);
    });
});

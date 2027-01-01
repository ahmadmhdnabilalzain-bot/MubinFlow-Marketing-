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
  const answer = async (client: string, more: object = { goOn: true,
    round: 0 }) => {
    const said = [];
    for (const a of await rows(client)) {
      said.push(await marketingAnswerAlarm(h.ports.store, client, a.kind,
        a.subject, h.time.iso(), "account-manager",
        { kind: "action", words: "seen", ...more }));
    }
    return said;
  };
  return { db, h, rows, answer };
}

describe("the doors of what was given up", () => {
  it("a held unit: one row, and the answer lets it go", async () => {
    const r = await rig();
    await r.h.queue.enqueue({ client: CLIENT, kind: "agent-run",
      key: "k1", payload: { task: { id: "t1", agent: "copywriter" } } });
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
      key: "k2", payload: { task: { id: "t1", agent: "copywriter" } } });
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

  it("words are kept as a note and wake nothing; stop ends it for good",
    async () => {
      const r = await rig();
      await r.h.queue.enqueue({ client: CLIENT, kind: "agent-run",
        key: "k3", payload: { task: { id: "t1", agent: "copywriter" } } });
      await r.db.query("update queue_units set state = 'held', "
        + "held_reason = 'no seat is left' where unique_key = 'k3'");
      const state = async () => (await r.db.query("select state from "
        + "queue_units where unique_key = 'k3'")).rows[0]!.state;
      await heldDoors(r.h);
      await r.answer(CLIENT, {});
      await heldDoors(r.h);
      expect(await state()).toBe("held");
      const [row] = await r.rows(CLIENT);
      expect(row!.noted?.map((n) => n.words)).toEqual(["seen"]);
      await r.answer(CLIENT, { reply: { do: "stop" } });
      for (let i = 0; i < 2; i += 1) await heldDoors(r.h);
      expect(await state()).toBe("held");
      expect(await r.rows(CLIENT)).toHaveLength(0);
    });

  it("held again, the round goes on: an old press wakes nothing",
    async () => {
      const r = await rig();
      await r.h.queue.enqueue({ client: CLIENT, kind: "agent-run",
        key: "k4", payload: { task: { id: "t1", agent: "copywriter" } } });
      const hold = () => r.db.query("update queue_units set state = "
        + "'held', held_reason = 'no seat' where unique_key = 'k4'");
      const state = async () => (await r.db.query("select state from "
        + "queue_units where unique_key = 'k4'")).rows[0]!.state;
      for (const round of [0, 1]) {
        await hold();
        await heldDoors(r.h);
        const [said] = await r.answer(CLIENT, { goOn: true, round });
        expect(said, `round ${round}`).toEqual({ ok: true });
        await heldDoors(r.h);
        expect(await state()).toBe("queued");
      }
      await hold();
      await heldDoors(r.h);
      const [old] = await r.answer(CLIENT, { goOn: true, round: 0 });
      expect(old!.ok).toBe(false);
      await heldDoors(r.h);
      expect(await state()).toBe("held");
    });
});


// The production senders drop a repeated id: one mail waits in the
// outbox however often the same message is handed on.
import { marketingMemoryChannel } from "@payroll/marketing/marketing";
import { pushChannel } from "@payroll/marketing-notify";
import { describe, expect, it } from "vitest";
import { outboxChannel } from "../src";
import { freshDb, hand, host } from "./kit";

const m = { id: "m-1", client: "c1", to: "a@demo.example", subject: "s",
  en: "e", ar: "ا" };

describe("production senders", () => {
  it("the outbox keeps one row for one id", async () => {
    const db = await freshDb();
    await host(db);
    const out = outboxChannel(db, hand(Date.UTC(2026, 11, 7, 9)));
    await out.send(m);
    await out.send(m);
    const rows = await db.query("select key from host_kv where area = "
      + "'outbox' and key = $1", [m.id]);
    expect(rows.rows).toHaveLength(1);
  });
  it("the push channel hands the same id on, so one mail and one key",
    async () => {
      const inner = marketingMemoryChannel(), keys: string[] = [];
      const c = pushChannel(inner, (async (_c: string, _k: string,
        key: string) => { keys.push(key); }) as never);
      await c.send(m);
      await c.send(m);
      expect(inner.sent).toHaveLength(1);
      expect(new Set(keys).size).toBe(1);
    });
});

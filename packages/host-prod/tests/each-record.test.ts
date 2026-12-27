// One client's broken payment or mail row holds nobody else's: A has one
// open row, B is served, and A is served once when its record reads again.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyPayments, filesIn, recordVerifiedPayment } from "../src";
import { recorderTransport } from "../src";
import { drainOutbox } from "../src/runner-mail";
import { apart } from "../src/each-record";
import { pgRecords } from "../src/kv";
import { freshDb, hand, host } from "./kit";

const at = "2026-12-07T09:00:00.000Z";

async function rig() {
  const db = await freshDb();
  const h = await host(db, { now: hand(undefined, 50) });
  // the rows are on the team's page, for a person
  const open = async (client: string) => (await pgRecords(db, h.time.iso)
    .list<{ status: string }>("senior-queue", `${client}/cannot-read/`))
    .filter((x) => x.value.status === "open");
  const put = (area: string, key: string, value: string) => db.query(
    "insert into host_kv values ($1, $2, $3, $4) on conflict (area, key) "
    + "do update set value = excluded.value", [area, key, value, at]);
  return { db, h, open, put };
}

describe("payments", () => {
  it("a broken row of A: B is paid, A has one row, then served once",
    async () => {
      const r = await rig();
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "each-"));
      for (const c of ["demo-a", "demo-b"]) {
        fs.mkdirSync(path.join(dir, c), { recursive: true });
        fs.writeFileSync(path.join(dir, c, "order.json"),
          JSON.stringify({ orderId: `o-${c}` }));
      }
      await r.put("paid-events", "demo-a/o-demo-a/evt1", "{broken");
      await recordVerifiedPayment(r.db, { client: "demo-b",
        order: "o-demo-b", at, event: { id: "evt2", amountFils: 100 } });
      expect(await applyPayments(r.h, filesIn(dir))).toEqual(["demo-b"]);
      await applyPayments(r.h, filesIn(dir));
      expect(await r.open("demo-a")).toHaveLength(1);
      await r.put("paid-events", "demo-a/o-demo-a/evt1", JSON.stringify({
        client: "demo-a", order: "o-demo-a", at,
        event: { id: "evt1", amountFils: 100 } }));
      expect(await applyPayments(r.h, filesIn(dir))).toEqual(["demo-a"]);
      expect(await applyPayments(r.h, filesIn(dir))).toEqual([]);
    });
});

describe("mail", () => {
  it("a broken row of A: B's goes, A has one row, then goes once",
    async () => {
      const r = await rig();
      const t = recorderTransport();
      const row = (client: string) => JSON.stringify({ client,
        to: `${client}@example.com`, subject: "s", en: "words",
        reason: "team-alert" });
      await r.put("outbox", "m-a", '{"client":"demo-a", broken');
      await r.put("outbox", "m-b", row("demo-b"));
      expect((await drainOutbox(r.h, t)).sent).toBe(1);
      await drainOutbox(r.h, t);
      expect(await r.open("demo-a")).toHaveLength(1);
      await r.put("outbox", "m-a", row("demo-a"));
      expect((await drainOutbox(r.h, t)).sent).toBe(1);
      expect((await drainOutbox(r.h, t)).sent).toBe(0);
      expect(await r.open("demo-a")).toHaveLength(0);
    });
});

describe("a database that is away", () => {
  it("is no bad record: the whole pass fails", async () => {
    const r = await rig();
    const h = { ...r.h, db: { ...r.h.db, query: async () => {
      throw new Error("connection refused"); } } };
    await expect(apart(h as never, "demo-a", { kind: "mail", id: "x" },
      async () => { throw new Error("connection refused"); }))
      .rejects.toThrow("connection refused");
    expect(await r.open("demo-a")).toHaveLength(0);
  });
});

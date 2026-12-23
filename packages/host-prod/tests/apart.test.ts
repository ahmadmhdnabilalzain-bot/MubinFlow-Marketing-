import { describe, expect, it } from "vitest";
import { asClient, enqueue } from "@payroll/marketing-queue";
import { CLIENT, OTHER, freshDb, host } from "./kit";

describe("a client cannot reach another's rows or files", () => {
  it("not through the files port", async () => {
    const h = await host(await freshDb());
    const put: any = await h.ports.files.put(OTHER, { purpose: "other",
      bytes: new Uint8Array([9, 9, 9]), extension: "txt" });
    expect(put.ok).toBe(true);
    const mine: any = await h.ports.files.read(OTHER, put.ref);
    expect(mine.ok).toBe(true);
    const theirs: any = await h.ports.files.read(CLIENT, put.ref);
    expect(theirs.ok).toBe(false);
    const gone: any = await h.ports.files.remove(CLIENT, put.ref);
    expect(gone.ok).toBe(false);
    expect((await h.ports.files.read(OTHER, put.ref) as any).ok).toBe(true);
    await h.close();
  });
  it("not through the secrets port", async () => {
    const h = await host(await freshDb());
    const s: any = await h.ports.secrets.seal(OTHER, { purpose:
      "platform-token", value: "token-of-florist-0001" });
    const own: any = await h.ports.secrets.open(OTHER, s.ref,
      h.capabilities.adapter);
    expect(own.value).toBe("token-of-florist-0001");
    const theirs: any = await h.ports.secrets.open(CLIENT, s.ref,
      h.capabilities.adapter);
    expect(theirs).toMatchObject({ ok: false, code: "client-mismatch" });
    await h.close();
  });
  it("not through the connector's ledger", async () => {
    const h = await host(await freshDb());
    const led = (await import("../src")).ledgerService(h.ports.store,
      h.time.iso)
      .connector();
    const e = { shape: "s", op: "publish", steps: {}, owner: "a",
      until: 10 };
    await led.claim(OTHER, "key-0001", e, 0);
    expect(await led.get(CLIENT, "key-0001")).toBeUndefined();
    expect((await led.get(OTHER, "key-0001"))!.shape).toBe("s");
    await h.close();
  });
  it("not through the database, by the rule of its own", async () => {
    const db = await freshDb();
    const h = await host(db);
    for (const c of [CLIENT, OTHER]) {
      await db.query("insert into records (client, collection, key, "
        + "version, record) values ($1, 'note', 'n1', 1, $2)",
      [c, JSON.stringify({ of: c })]);
      await enqueue(db, () => 1, { id: `u-${c}`, client: c,
        kind: "daily-read" });
      await h.ports.files.put(c, { purpose: "other", extension: "txt",
        bytes: new Uint8Array([1]) });
    }
    for (const t of ["records", "queue_units", "files"]) {
      const own = await asClient(db, CLIENT, (tx) =>
        tx.query(`select client from ${t}`));
      expect(own.rows.length, t).toBeGreaterThan(0);
      expect(own.rows.every((r) => r.client === CLIENT)).toBe(true);
    }
    await expect(asClient(db, CLIENT, (tx) => tx.query("insert into "
      + "records (client, collection, key, version, record) values "
      + "($1, 'note', 'n2', 1, '{}')", [OTHER])))
      .rejects.toThrow(/row-level security/);
    await h.close();
  });
});

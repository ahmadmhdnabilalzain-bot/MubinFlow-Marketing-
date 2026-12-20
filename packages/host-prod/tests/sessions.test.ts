import { describe, expect, it } from "vitest";
import { marketingMemoryIdentity } from "@payroll/marketing/marketing";
import { pgSessionStore } from "../src/sessions";
import { migrateAll } from "../src/migrate";
import { freshDb } from "./kit";

// A session made by one process is known to another that shares the
// database; signing out in one ends it in both.
const signer = { userId: "u1", name: "Noor", role: "client-owner" };

async function twoProcesses(now = () => Date.now()) {
  const db = await freshDb();
  await migrateAll(db);
  const make = () => marketingMemoryIdentity(() => "x",
    { store: pgSessionStore(db), now });
  return { a: make(), b: make(), db };
}

describe("sessions kept in the database", () => {
  it("are known to a second process", async () => {
    const { a, b } = await twoProcesses();
    const s = a.test.signIn(signer, "c1");
    if (!s.ok) throw new Error("no session");
    const r = await b.port.current(s.session);
    expect(r).toMatchObject({ ok: true, client: "c1" });
    expect(await b.port.require(s.session, "c1", ["client-owner"]))
      .toMatchObject({ ok: true });
    expect(await b.port.require(s.session, "c2", ["client-owner"]))
      .toMatchObject({ ok: false, code: "not-this-client" });
  });
  it("end in both when one signs out", async () => {
    const { a, b } = await twoProcesses();
    const s = a.test.signIn(signer, "c1");
    if (!s.ok) throw new Error("no session");
    expect((await b.port.current(s.session)).ok).toBe(true);
    b.test.signOut(s.session);
    expect((await a.port.current(s.session)).ok).toBe(false);
  });
  it("lapse for every process, and a made-up one is refused", async () => {
    let t = 1_000_000;
    const { a, b } = await twoProcesses(() => t);
    const s = a.test.signIn(signer, "c1");
    if (!s.ok) throw new Error("no session");
    t += 13 * 3600_000;
    expect((await b.port.current(s.session)).ok).toBe(false);
    expect((await a.port.current("0".repeat(64))).ok).toBe(false);
  });
  it("keep no session id, only its hash", async () => {
    const { a, db } = await twoProcesses();
    const s = a.test.signIn(signer, "c1");
    if (!s.ok) throw new Error("no session");
    await a.port.current(s.session);
    const rows = await db.query("select key, value from host_kv where "
      + "area = 'sessions'");
    expect(JSON.stringify(rows.rows)).not.toContain(s.session);
  });
});

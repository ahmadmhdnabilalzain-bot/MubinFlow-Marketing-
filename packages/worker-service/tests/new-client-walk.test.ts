// A client who has only just signed up has nothing to walk yet: no row,
// no alarm, no paid ask. A read that fails is another matter.
import { describe, expect, it } from "vitest";
import { pilotHost } from "../src/pilot-host";
import { memoryRecords } from "../src/records";
import { createService } from "../src/service";
import { addClient, open } from "./kit";

const NEW = "new-bakery";

async function world() {
  const p = await open();
  const store = p.ports.store;
  const put = async (client: string, c: never, r: object) => {
    const w = await store.create(client, c, r as never);
    if (!w.ok) throw new Error(w.message);
  };
  const at = "2026-12-06T08:00:00Z";
  await put(NEW, "signup-account" as never, { client: NEW,
    business: "New Bakery", email: "o@new.example",
    mobile: "+971500000000", createdAt: at });
  await put("operator-own", "client-number" as never, {
    client: "operator-own", n: 1, owner: NEW, at });
  let broken = false;
  const real = pilotHost(p);
  const faulty = Object.create(store) as typeof store;
  faulty.get = ((c: string, k: never, key: string) =>
    broken && k === "switch" && c === NEW
      ? Promise.resolve({ ok: false, code: "failed", message: "down" })
      : store.get(c, k, key)) as never;
  faulty.many = undefined as never;
  const s = createService({ host: { ...real,
    ports: { ...real.ports, store: faulty } }, records: memoryRecords() });
  const rows = async () => {
    const l = await store.list(NEW, "alarm", () => true);
    return l.ok ? l.records.map((x) => x.record.subject) : [];
  };
  const ticks = async (n: number) => {
    let last = await s.tick();
    for (let i = 1; i < n; i += 1) last = await s.tick();
    return last;
  };
  return { p, rows, ticks, down: () => { broken = true; } };
}

describe("a client with no record yet", () => {
  it("is quiet: no row, no walk, and no operator book is a client",
    async () => {
      const w = await world();
      const last = await w.ticks(6);
      expect(await w.rows()).toEqual([]);
      expect(last.waiting).toEqual([]);
      expect(last.walks).toBe(0);
      expect(last.clients).toBe(1);
    });

  it("is walked once its records are there", async () => {
    const w = await world();
    await w.ticks(2);
    await addClient(w.p, NEW);
    const last = await w.ticks(1);
    expect(last.walks + last.waiting.length).toBeGreaterThan(0);
  });

  it("still has its row when a read really fails", async () => {
    const w = await world();
    w.down();
    await w.ticks(6);
    expect((await w.rows()).length).toBe(1);
  });
});

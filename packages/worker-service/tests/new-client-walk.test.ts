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
  const records = memoryRecords();
  const real = pilotHost(p);
  const faulty = Object.create(store) as typeof store;
  faulty.get = ((c: string, k: never, key: string) =>
    broken && k === "switch" && c === NEW
      ? Promise.resolve({ ok: false, code: "failed", message: "down" })
      : store.get(c, k, key)) as never;
  faulty.many = undefined as never;
  const s = createService({ host: { ...real,
    ports: { ...real.ports, store: faulty } }, records });
  const rows = async () => {
    const l = await store.list(NEW, "alarm", () => true);
    return l.ok ? l.records.map((x) => x.record.subject) : [];
  };
  const ticks = async (n: number) => {
    let last = await s.tick();
    for (let i = 1; i < n; i += 1) last = await s.tick();
    return last;
  };
  let lost = "";
  const get = faulty.get;
  faulty.get = ((c: string, k: never, key: string) => k === lost
    ? Promise.resolve({ ok: false, code: "not-found", message: "gone" })
    : get(c, k, key)) as never;
  return { p, rows, ticks, down: () => { broken = true; },
    up: () => { broken = false; },
    records,
    lose: (kind: string) => { lost = kind; }, store };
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

  it("goes on by itself once the read is good again", async () => {
    const w = await world();
    w.down();
    await w.ticks(6);
    w.up();
    await w.ticks(3);
    const l = await w.store.list(NEW, "alarm", () => true);
    const rows = l.ok ? l.records.map((x) => x.record) : [];
    expect(rows).toHaveLength(1);
    expect(rows.filter((x) => !x.closedAt)).toEqual([]);
    const status = await w.records.get("client-status", NEW);
    expect((status as { state: string }).state).not.toBe("unreadable");
  });

  // onboarded by us, with no sign-up of their own: a record gone is lost
  it.each(["profile", "content-choice", "settings"])(
    "keeps its row where a set-up client loses its %s", async (kind) => {
      const w = await world();
      const PILOT = "pilot-bakery";
      await addClient(w.p, PILOT);
      w.lose(kind);
      await w.ticks(6);
      const l = await w.store.list(PILOT, "alarm", () => true);
      expect(l.ok && l.records.length).toBe(1);
    });
});

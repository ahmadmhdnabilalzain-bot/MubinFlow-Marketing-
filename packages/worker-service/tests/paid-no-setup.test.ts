// A paid client whose set-up is not done: one row that says so, and the
// talks of the order are still run.
import { marketingFixture, type MarketingClock }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { pilotHost } from "../src/pilot-host";
import { memoryRecords } from "../src/records";
import { createService } from "../src/service";
import { addClient, movingClock, open } from "./kit";
import { readWork } from "../src/work";

const NEW = "new-bakery";
const AT = "2026-12-06T08:00:00Z";

async function world(clock?: MarketingClock) {
  const p = await open(clock ? { clock } : {});
  const put = async (client: string, c: never, r: object) => {
    const w = await p.ports.store.create(client, c, r as never);
    if (!w.ok) throw new Error(`${c}: ${w.message}`);
  };
  await put("operator-own", "client-number" as never, {
    client: "operator-own", n: 1, owner: NEW, at: AT });
  await put(NEW, "signup-order" as never, {
    ...marketingFixture("signup-order" as never) as object,
    client: NEW, state: "paid" });
  const s = createService({ host: pilotHost(p), records: memoryRecords() });
  const rows = async () => {
    const l = await p.ports.store.list(NEW, "alarm", () => true);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { p, put, s, rows };
}

describe("paid, and no set-up", () => {
  it("has one row that says the set-up is missing", async () => {
    const w = await world();
    for (let n = 0; n < 5; n += 1) await w.s.tick();
    const rows = await w.rows();
    expect(rows.map((r) => r.subject)).toEqual([`setup ${NEW}`]);
    expect(rows[0]!.figures).toMatch(/set-up is missing/);
    await addClient(w.p, NEW);
    await w.s.tick();
    expect((await w.rows()).find((r) => r.subject === `setup ${NEW}`)!
      .closedAt).toBeDefined();
  });

  it("still gives the order's open talk to its agent", async () => {
    const w = await world();
    const ID = "00000000-0000-4000-8000-00000000000a";
    const TASK = "00000000-0000-4000-8000-00000000000b";
    const consult = { id: ID, client: NEW, asker: "copywriter",
      to: "project-manager", askerTask: ID, consultTask: TASK, n: 1,
      question: "Warm?", state: "open", askedAt: AT, channel: "consult",
      turns: [{ by: "copywriter", kind: "ask", text: "Warm?", at: AT }] };
    await w.put(NEW, "consult" as never, consult);
    await w.put(NEW, "task" as never, {
      ...marketingFixture("task" as never) as object, client: NEW,
      id: consult.consultTask, agent: consult.to, artifact: "consult",
      step: "start", state: "queued", key: ID, period: "2026-12-01-31d",
      builtFrom: [] });
    const r = await readWork(w.p.ports as never, NEW, "2026-12-01-31d");
    expect(r.ok ? r.work.agent.map((a) => a.by) : r.message)
      .toEqual([consult.to]);
    const tick = await w.s.tick();
    expect(tick.walks).toBe(1);
    expect(tick.ran).toBeGreaterThan(0);
  });

  it.each(["profile", "content-choice"])(
    "says a worked client's %s is gone, and tells the team", async (kind) => {
      const w = await world();
      await addClient(w.p, NEW);
      await w.put(NEW, "task" as never, {
        ...marketingFixture("task" as never) as object, client: NEW,
        state: "done" });
      const store = w.p.ports.store;
      const many = store.many, get = store.get.bind(store);
      store.many = undefined as never;
      store.get = ((c: string, k: never, key: string) => k === kind
        ? Promise.resolve({ ok: false, code: "not-found", message: "gone" })
        : get(c, k, key)) as never;
      const told: (string | null)[] = [];
      const s = createService({ records: memoryRecords(), host: {
        ...pilotHost(w.p),
        unreadable: async (c: string, why: string | null) => {
          if (c === NEW) told.push(why);
        } } });
      await s.tick();
      // exact optional types: put it back, or take the key away again
      if (many) store.many = many;
      else delete store.many;
      store.get = get as never;
      expect((await w.rows()).map((r) => r.subject)).toContain(`lost ${NEW}`);
      expect(told).toContain("records of the client are gone");
    });

  it("gives an answered question back to its maker to run", async () => {
    const w = await world();
    const ID = "00000000-0000-4000-8000-00000000000a";
    const TASK = "00000000-0000-4000-8000-00000000000b";
    await w.put(NEW, "consult" as never, { id: ID, client: NEW,
      asker: "copywriter", to: "account-manager", askerTask: ID,
      consultTask: TASK, n: 1, question: "Warm?", state: "answered",
      answer: "Warm and short.", answeredAt: AT, askedAt: AT,
      channel: "consult", turns: [
        { by: "copywriter", kind: "ask", text: "Warm?", at: AT },
        { by: "account-manager", kind: "answer",
          text: "Warm and short.", at: AT }] });
    await w.put(NEW, "task" as never, {
      ...marketingFixture("task" as never) as object, client: NEW, id: ID,
      agent: "copywriter", artifact: "consult", step: "start",
      state: "queued", key: ID, period: "2026-12-01-31d", builtFrom: [] });
    const r = await readWork(w.p.ports as never, NEW, "2026-12-01-31d");
    expect(r.ok ? r.work.agent.map((a) => a.by) : r.message)
      .toEqual(["copywriter"]);
    expect((await w.s.tick()).ran).toBeGreaterThan(0);
  });

  it("goes to the team once its answer time has passed", async () => {
    const clock = movingClock("2026-12-06T08:00:00Z");
    const w = await world(clock.clock);
    const told: string[] = [];
    const service = () => createService({ records: memoryRecords(), host: {
      ...pilotHost(w.p),
      overdue: async (c: string, id: string) => {
        if (c === NEW) told.push(id);
      } } });
    await service().tick();
    expect(told).toEqual([]);
    clock.hours(30);
    await service().tick();
    await service().tick();
    expect(new Set(told).size).toBe(1);
    const row = (await w.rows()).find((r) => r.subject === `setup ${NEW}`)!;
    expect(row.toldUp?.map((t) => t.to)).toEqual(["operations-manager"]);
  });
});

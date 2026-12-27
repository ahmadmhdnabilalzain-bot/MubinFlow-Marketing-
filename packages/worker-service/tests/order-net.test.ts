// An order nothing moves and nobody is asked about gets one row, over
// thirty days and a restart; a healthy or client-waiting order gets none.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { orderNet } from "../src/order-net";
import { memoryRecords } from "../src/records";

const C = "demo";
const at = (days: number) =>
  new Date(Date.parse("2026-01-05T00:00:00.000Z") + days * 86_400_000)
    .toISOString();
const piece = (id: string, status: string, check = "passed") =>
  ({ id, status, check });

function rig() {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  const env = () => ({ records, ports: {},
    host: { ports: { store } } }) as never;
  const month = async () => {
    for (let d = 1; d <= 30; d += 1) await orderNet(env(), C, at(d));
  };
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return l.ok ? l.records.map((r) => r.record) : [];
  };
  const put = (kind: string, value: object) =>
    records.put(kind, `${C}/o1`, value);
  return { records, month, rows, put, store, env };
}

const STILL = { step: "make", since: at(0), made: true,
  pieces: [piece("p1", "approved"), piece("p2", "approved"),
    piece("p3", "held", "unprepared")] };

describe("an order that stands still", () => {
  it("has exactly one row, also after thirty days and a restart",
    async () => {
      const r = rig();
      await r.put("social-order", STILL);
      await r.month();
      await r.month();
      const rows = await r.rows();
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ owner: "account-manager" });
      expect(rows[0]!.figures).toContain("missing p3");
      expect(rows[0]!.closedAt).toBeUndefined();
    });

  it("closes its row when the order moves", async () => {
    const r = rig();
    await r.put("social-order", STILL);
    await r.month();
    await r.put("social-order", { ...STILL, done: true });
    await r.month();
    expect((await r.rows())[0]!.closedAt).toBeDefined();
  });

  it("adds none where a row or a queue entry already asks", async () => {
    const r = rig();
    await r.put("social-order", STILL);
    await r.records.put("senior-queue", "q", { client: C, order: "o1",
      status: "open" });
    await r.month();
    expect(await r.rows()).toHaveLength(0);
  });

  it("is silent for a healthy order and a waiting client", async () => {
    for (const rec of [
      { ...STILL, pieces: [piece("p1", "waiting")] },
      { ...STILL, pieces: [piece("p1", "waiting"),
        piece("p3", "held", "unprepared")] },
      { ...STILL, pieces: [piece("p1", "held", "todo")] },
      { ...STILL, closed: true }]) {
      const r = rig();
      await r.put("social-order", rec);
      await r.put("website-order", { step: "brief", since: at(0),
        waiting: { who: "client", why: "brief" } });
      await r.month();
      expect(await r.rows()).toHaveLength(0);
    }
  });

  it("nets a website and an ads order too", async () => {
    for (const [kind, rec] of [["website-order", { step: "build",
      since: at(0), waiting: { who: "team", why: "no key" } }],
    ["ads-order", { step: "build", since: at(0), failures: { build: 9 },
      held: { build: ["no account"] } }]] as const) {
      const r = rig();
      await r.put(kind, rec);
      await r.month();
      expect(await r.rows()).toHaveLength(1);
    }
  });

  it("tells a job that keeps failing, and closes when it succeeds",
    async () => {
      const r = rig();
      await r.put("social-order", { ...STILL,
        pieces: [piece("p1", "approved")] });
      const state = (failures: number, st: string) => r.records.put(
        "job-state", `${C}/social-order:o1`, { job: "social-order:o1",
          client: C, slot: "o1:deliver", lastRunAt: at(0), failures,
          state: st, lastError: "ENOENT: p1-3.png" });
      await state(2, "retrying");
      await r.month();
      expect(await r.rows()).toHaveLength(0);
      await state(5, "gave-up");
      await r.month();
      const rows = await r.rows();
      expect(rows).toHaveLength(1);
      expect(rows[0]!.figures).toContain("p1-3.png");
      await state(0, "done");
      await r.month();
      expect((await r.rows())[0]!.closedAt).toBeDefined();
    });

  it("comes back a day after an answer while the order stands", async () => {
    const r = rig();
    await r.put("social-order", STILL);
    await r.month();
    const [row] = await r.rows();
    await marketingAnswerAlarm(r.store, C, row!.kind, row!.subject, at(31),
      "account-manager", { kind: "reason", words: "seen" });
    for (let d = 32; d <= 34; d += 1) await orderNet(r.env(), C, at(d));
    const open = (await r.rows()).filter((x) => !x.closedAt && !x.answer);
    expect(open).toHaveLength(1);
  });

  it("adds none beside an answered ads ask that still stands", async () => {
    const r = rig();
    await r.put("social-order", STILL);
    await marketingHeldAlarm(r.store, C, "ads-ask make o1", "order o1",
      "waiting", at(0), "run");
    await marketingAnswerAlarm(r.store, C, "talk-held",
      "ads-ask make o1", at(0), "account-manager",
      { kind: "reason", words: "stop" });
    await r.month();
    expect(await r.rows()).toHaveLength(1);
  });

  it("nets a logo, a search and a scheduling order too", async () => {
    for (const [kind, rec] of [
      ["logo-order", { step: "routes", since: at(0),
        waiting: { who: "team", why: "no maker" } }],
      ["search-order", { stuck: "audit: it failed", done: [] }],
      ["schedule-order", { step: "post", failures: {}, sent: {},
        attempts: { p1: 9 } }]] as const) {
      const r = rig();
      await r.put(kind, rec);
      await r.month();
      expect(await r.rows(), kind).toHaveLength(1);
    }
  });
});


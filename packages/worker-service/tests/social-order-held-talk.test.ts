// A piece held on a talk is not a piece that did not pass: nothing is made
// again, on this run or a later one, and it is filed held once.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { talkAnswered } from "../src/stops";
import { act, rig, stub } from "./social-order-kit";

const WHY = "social:p1 is held: copywriter gave no confirmation.";
const held = async () => ({ ok: false as const, held: true,
  reasons: [WHY] });

const rows = async (r: ReturnType<typeof rig>) => {
  const all = await Promise.all(["p1", "p2", "p3"].map((id) =>
    r.rec.get<{ kind: string; reasons: string[] }>("senior-queue",
      `demo-bakery/o1/${id}/held`)));
  return all.filter(Boolean);
};

describe("a held talk buys no make", () => {
  it("first judgement held: no repair, one row a piece, over runs",
    async () => {
      const s = stub();
      let judged = 0;
      s.ports.senior = async () => { judged++; return held(); };
      const r = rig(s);
      for (let n = 0; n < 3; n++) { await r.tick(); r.hours(1); }
      expect(s.calls.repair).toBe(0);
      expect(judged).toBe(3);
      expect((await rows(r)).map((x) => x!.reasons)).toEqual(
        [[WHY], [WHY], [WHY]]);
    });

  it("held after one repair: that one make and no more", async () => {
    const s = stub({ count: 1 } as never, { count: 1 });
    let n = 0;
    s.ports.senior = async () => (n++ === 0
      ? { ok: false, reasons: ["off brand"] } : held());
    const r = rig(s);
    await r.tick();
    expect(s.calls.repair).toBe(1);
    expect(n).toBe(2);
  });

  it("a change held on a talk is one paid revise, never retried",
    async () => {
      const s = stub({}, { count: 1 });
      const r = rig(s);
      await r.tick();
      s.ports.senior = held;
      act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
      for (let n = 0; n < 4; n++) { r.hours(2); await r.tick(); }
      expect(s.calls.revise).toBe(1);
      expect(s.calls.repair).toBe(0);
      expect((await r.state())!.pieces[0]!.status).toBe("held");
      expect(await rows(r)).toHaveLength(1);
    });

  it("a change whose reading is held is one row and one alarm, not tried "
    + "again until the clock asks", async () => {
    const s = stub({}, { count: 1 });
    const r = rig(s);
    await r.tick();
    let asked = 0, ready = false;
    const real = s.ports.revise;
    s.ports.revise = async (...a) => {
      asked++;
      return ready ? real(...a) : { held: [{ order: "o1",
        to: "account-manager", matter: "comment-sort/x", why: WHY, clock: true,
        at: "2026-12-21T08:00:00Z" }] } as never;
    };
    act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
    await r.tick();
    r.hours(0);
    await r.tick();
    await r.tick();
    expect(asked).toBe(1);
    expect((await r.state())!.pieces[0]!.status).toBe("revising");
    ready = true;
    r.hours(2);
    await r.tick();
    await r.tick();
    expect(asked).toBe(2);
    expect((await r.state())!.pieces[0]!.status).not.toBe("revising");
  });

  it("leaves no answered row open once the step has run", async () => {
    const s = stub({}, { count: 1 });
    const r = rig(s), real = s.ports.revise;
    const store = Object.assign(Object.create(marketingMemoryStore()), {
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) });
    (r.e as unknown as { host: { ports: { store: unknown } } }).host.ports
      .store = store;
    type Row = { subject: string; closedAt?: string };
    const open = async (): Promise<Row[]> =>
      (await store.list("demo-bakery", "alarm")).records
        .map((x: { record: Row }) => x.record)
        .filter((a: Row) => !a.closedAt);
    await r.tick();
    let ready = false;
    s.ports.revise = async (...a) => ready ? real(...a) : { held: [{
      order: "o1", to: "account-manager", matter: "revise/x", why: WHY,
      at: "2026-12-21T08:00:00Z" }] } as never;
    act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
    await r.tick();
    const [row] = await open();
    expect(await marketingAnswerAlarm(store, "demo-bakery", "talk-held",
      row!.subject, r.now(), "account-manager",
      { kind: "action", words: "Seen to, go again." }))
      .toMatchObject({ ok: false, noted: true });
    for (let n = 0; n < 2; n++) { r.hours(2); await r.tick(); }
    // words alone: noted on the open row, nothing run
    expect((await r.state())!.pieces[0]!.status).toBe("revising");
    expect(await marketingAnswerAlarm(store, "demo-bakery", "talk-held",
      row!.subject, r.now(), "account-manager",
      { kind: "action", words: "Seen to, go again.", goOn: true }))
      .toEqual({ ok: true });
    ready = true;
    for (let n = 0; n < 4; n++) { r.hours(2); await r.tick(); }
    expect((await r.state())!.pieces[0]!.status).not.toBe("revising");
    expect(await open()).toEqual([]);
  });

  it("buys nothing on an answered row while another paid row of the order "
    + "stands open", async () => {
    const s = stub({}, { count: 1 });
    const r = rig(s);
    const store = Object.assign(Object.create(marketingMemoryStore()), {
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) });
    (r.e as unknown as { host: { ports: { store: unknown } } }).host.ports
      .store = store;
    await r.tick();
    const asked: string[] = [];
    s.ports.revise = async (...a) => {
      const id = String((a[2] as { id?: string }).id ?? a[2]);
      asked.push(id);
      return { held: [{ order: "o1", matter: `revise/${id}`, why: WHY,
    to: "account-manager",
        at: "2026-12-21T08:00:00Z" }] } as never;
    };
    act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
    for (let n = 0; n < 3; n++) { r.hours(2); await r.tick(); }
    expect(asked).toHaveLength(1);
    const paid = { ...s.calls }, since = r.now();
    r.hours(1);
    await marketingHeldAlarm(store, "demo-bakery", "stuck o1 make",
      "order o1", "another matter", r.now(), "run", "account-manager",
      undefined, undefined, undefined, "o1");
    await marketingAnswerAlarm(store, "demo-bakery", "talk-held",
      "stuck o1 make", r.now(), "account-manager",
      { kind: "action", words: "Go again." });
    // the answer does wake the order; the open row still holds its work
    expect(await talkAnswered(r.e, "demo-bakery", since, "o1")).toBe(true);
    for (let n = 0; n < 6; n++) { r.hours(30); await r.tick(); }
    expect(asked).toHaveLength(1);
    expect(s.calls).toEqual(paid);
  });
});

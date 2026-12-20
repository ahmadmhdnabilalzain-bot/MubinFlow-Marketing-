// LEDGER 4rg: the order watch reads the real flow's state; the close
// stops the flow and the client's app reads the order as closed.
import { describe, expect, it } from "vitest";
import {
  flowOrderWatch, runScheduler, type FlowOrders,
} from "../src";
import { C, DAY, ORDER, orderWorld } from "./order-kit";

type Seen = { step: string; since: string; closed?: boolean };

function flowRig(w: Awaited<ReturnType<typeof orderWorld>>, paid: boolean) {
  const recs = new Map<string, string>();
  const store = { get: async <T>(c: string, k: string) => {
    const v = recs.get(`${c}|${k}`);
    return v === undefined ? undefined : JSON.parse(v) as T; },
  put: async (c: string, k: string, v: unknown) => {
    recs.set(`${c}|${k}`, JSON.stringify(v)); } };
  let step = "intake";
  const flow: FlowOrders = { orders: async () => [ORDER],
    state: async () => ({ step, done: step === "done" }),
    facts: async () => ({ paid, job: w.job }) };
  const watch = flowOrderWatch({ store: w.store, flow, records: store,
    owes: (s) => s === "intake" || s === "payment"
      ? { en: "tell us about your business", ar: "أخبرنا عن عملك" }
      : null });
  return { recs, store, watch, at: (s: string) => { step = s; } };
}

describe("4rg: the watch reads the flow, nothing is fed by hand", () => {
  it("a client step waits, an automatic step does not", async () => {
    const w = await orderWorld(true);
    const f = flowRig(w, true);
    await f.store.put("website-order", `${C}/${ORDER}`,
      { step: "intake", since: w.env.now() });
    const a = await f.watch.facts(C);
    expect(a[0]).toMatchObject({ order: ORDER, paid: true, waiting: true,
      job: w.job });
    f.at("website-design");
    expect((await f.watch.facts(C))[0]?.waiting).toBe(false);
  });
  it("the close marks the flow's record closed and files the job as "
    + "closed by the system", async () => {
    const w = await orderWorld(true);
    const f = flowRig(w, true);
    await f.store.put("website-order", `${C}/${ORDER}`,
      { step: "intake", since: w.env.now() });
    const rec = new Map<string, unknown>();
    w.deps.orders = f.watch;
    w.deps.records = { get: f.store.get, put: async (c, k, v) => {
      rec.set(`${c}|${k}`, v); await f.store.put(c, k, v); } };
    w.jump(31 * DAY);
    await runScheduler(w.deps);
    const seen = await f.store.get<Seen>("website-order", `${C}/${ORDER}`);
    expect(seen?.closed).toBe(true);
    expect(await f.watch.facts(C)).toEqual([]);
    const ev = await w.store.list(C, "job-history");
    const closed = ev.ok ? ev.records.filter((e) => e.record.kind
      === "closed") : [];
    expect(closed).toHaveLength(1);
    expect(closed[0]?.record.by).toEqual({ kind: "system",
      id: "scheduler" });
    await runScheduler(w.deps);
    w.jump(DAY);
    await runScheduler(w.deps);
    expect(w.channel.sent.filter((m) => m.id.endsWith("closed")))
      .toHaveLength(1);
  });
  it("an unpaid order is never closed, however long", async () => {
    const w = await orderWorld(false);
    const f = flowRig(w, false);
    await f.store.put("website-order", `${C}/${ORDER}`,
      { step: "payment", since: w.env.now() });
    w.deps.orders = f.watch;
    w.deps.records = f.store;
    for (let i = 0; i < 45; i++) { w.jump(DAY); await runScheduler(w.deps); }
    const seen = await f.store.get<Seen>("website-order", `${C}/${ORDER}`);
    expect(seen?.closed).toBeUndefined();
  });
});

describe("4rg: the worker's own notes reach the channel once", () => {
  it("a stage note is handed on once", async () => {
    const w = await orderWorld(true);
    const f = flowRig(w, true);
    await f.store.put("client-message", `${C}/order/o1/intake`,
      { client: C, key: "order/o1/intake", kind: "stage", at: "x",
        en: "Your turn: tell us about your business.",
        ar: "دورك الآن: أخبرنا عن عملك.", queued: true });
    w.deps.records = { ...f.store, list: async <T>(c: string) =>
      [...f.recs].filter(([k]) => k.startsWith(`${c}|`)).map(([k, v]) =>
        ({ key: k.slice(c.length + 1), value: JSON.parse(v) as T })) };
    await runScheduler(w.deps);
    await runScheduler(w.deps);
    expect(w.channel.sent.filter((m) => m.id.startsWith("note/")))
      .toHaveLength(1);
  });
});

// A talk has the payment state of the work it is about: a paid order's
// talk runs whatever the month's plan says, an unpaid month's stays held.
import { describe, expect, it } from "vitest";
import {
  marketingFixture, marketingSpendGate, marketingStepGate,
} from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT } from "./kit";
import { world } from "./social-world";

const ASKER = "00000000-0000-4000-8000-00000000000a";
const ASKED = "00000000-0000-4000-8000-00000000000b";
const ORDER = "2026-12-20-31d", UNPAID = "2027-03-01-31d";
const TODAY = "2026-12-07-1d";
const AT = "2026-12-07T09:00:00.000Z";

async function filed(work: string, state = "paid") {
  const w = await world({ pay: true, brief: false });
  const store = w.h.ports.store;
  const l = await store.list(CLIENT, "signup-order");
  if (!l.ok) throw new Error(l.message);
  const o = l.records[0]!;
  if (state !== "paid") {
    const r = await store.replace(CLIENT, "signup-order",
      { ...o.record, state } as never, o.version);
    if (!r.ok) throw new Error(r.message);
    expect(r).toMatchObject({ ok: true });
  }
  const put = async (c: never, rec: object) => expect(await store
    .create(CLIENT, c, rec as never)).toMatchObject({ ok: true });
  const task = { ...marketingFixture("task"), client: CLIENT,
    builtFrom: [], state: "queued" };
  await put("task" as never, { ...task, id: ASKER, period: work });
  await put("consult" as never, { id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", asker: "copywriter", to: "creative-director",
    askerTask: ASKER, consultTask: ASKED, question: "Warm?",
    state: "open", askedAt: AT,
    turns: [{ by: "copywriter", kind: "ask", text: "Warm?", at: AT }] });
  await put("task" as never, { ...task, id: ASKED, key: "talk-1",
    agent: "creative-director", artifact: "consult", step: "start",
    period: TODAY });
  return { h: w.h, store };
}

async function ran(work: string, state = "paid") {
  const { store } = await filed(work, state);
  const walk = marketingSpendGate(store);
  const gate = async (id: string, artifact: string) => (await
  marketingStepGate(store, walk, { client: CLIENT, period: TODAY,
    artifact, task: id })).ok;
  const unit = async (id: string) => (await spendGates(store,
    () => Date.parse(AT)).unit({ client: CLIENT,
    payload: { task: { id } } })).ok;
  return { talk: [await gate(ASKED, "consult"), await unit(ASKED)],
    maker: await gate(ASKER, "copy-deliverable") };
}

describe("a talk pays as its work", () => {
  it("runs for a paid order with no month plan", async () => {
    expect((await ran(ORDER)).talk).toEqual([true, true]);
  }, 60_000);
  it("is held for work of a month not paid", async () => {
    expect((await ran(UNPAID)).talk).toEqual([false, false]);
  }, 60_000);
  // an order is never refunded (4no): unpaid is the other state
  it("is held where the order is unpaid", async () => {
    expect((await ran(ORDER, "awaiting-payment")).talk).toEqual([false, false]);
  }, 60_000);
  it("lets no maker run pass that did not before", async () => {
    expect((await ran(ORDER)).maker).toBe(false);
  }, 60_000);
  it("tells the team of the held talk once", async () => {
    const { h } = await filed(UNPAID);
    for (let n = 0; n < 2; n += 1) {
      await serviceHost(h, BUILD_DONE).walk({ client: CLIENT, period: TODAY,
        owner: "o", parallel: 1, maxRuns: 9, periodRuns: 99 } as never);
    }
    const box = await h.ports.notify.list(CLIENT, { kind: "operator" });
    const tasks = await h.ports.store.list(CLIENT, "task",
      (t) => t.blockedReason === "payment");
    const held = tasks.ok ? tasks.records.map((t) => t.record.id) : [];
    expect(held).toHaveLength(1);
    const rows = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.subject === "talk talk-1");
    expect(rows.ok ? rows.records.map((x) => x.record.figures) : [])
      .toEqual([expect.stringMatching(/^Not paid/)]);
    expect(box.ok ? box.items.map((i) => i.refersTo) : [])
      .toEqual([held]);
  }, 60_000);
});

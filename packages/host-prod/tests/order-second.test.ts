// A client's second website order, paid at checkout while the first
// order's file stands: it is not started, the account manager gets one
// row that says it is paid, the other order's file takes no payment,
// and the client is told nothing that is not so.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import type { MarketingAlarm } from "@payroll/contract";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { filesIn } from "../src";
import { pgRecords } from "../src/kv";
import { openWebsiteOrder } from "../src/website-open";
import { CLIENT, hand } from "./kit";
import { listStandIn } from "./list-stand";
import { world } from "./order-world";
import "../../../tools/lib/gate-testkit.mjs";

async function secondOrder(w: Awaited<ReturnType<typeof world>>) {
  const c = await w.s.flow.choose(CLIENT, "standard",
    { start: "2027-02-20", days: 45 }, "website");
  if (!c.ok) throw new Error(c.message);
  const back = await listStandIn(w.h, CLIENT, c.order.id, "website");
  const asked = await w.s.flow.pay(CLIENT, c.order.id,
    { success: "/ok", cancel: "/no" });
  expect(asked).toMatchObject({ ok: true });
  const o = (await w.s.book.order(CLIENT, c.order.id))!;
  const input = w.s.pending.get(o.session!)!;
  const ev = w.s.callPending({ id: "evt-2", kind: "paid",
    session: o.session!, client: CLIENT, period: input.period,
    amount: input.amount, currency: "AED" });
  const r = await w.s.callback(ev.body, ev.signature);
  expect(r.ok).toBe(true);
  await back();
  return c;
}

it.each([["with its order id", true], ["with no order id", false]] as const)(
  "a second website order is held, the first one's file %s",
  async (_n, named) => {
    const clock = hand();
    const w = await world("website", (dir, tools) => ({ env: {
      MARKETING_ORDERS_DIR: dir }, order: { files: filesIn(dir), tools,
      flow: { main: async () => undefined }, makers: {} } }),
    { now: clock });
    const sent: string[] = [];
    const put = w.h.ports.notify.put.bind(w.h.ports.notify);
    w.h.ports.notify.put = async (client, n) => {
      sent.push((n as { refersTo: string[] }).refersTo.join(" "));
      return put(client, n);
    };
    const file = path.join(w.dir, CLIENT, "order.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const first = { client: CLIENT, job: "client", jobNumber: "J-1",
      ...(named ? { orderId: w.order } : {}), pictures: 5,
      brand: { kind: "existing" }, orderVersion: 1, payments: [] };
    fs.writeFileSync(file, JSON.stringify(first));
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    await w.round();
    const records = pgRecords(w.h.db, w.h.time.iso);
    const said = async () => (await queuedMessages(records, CLIENT))
      .map((m) => m.key);
    const before = fs.readFileSync(file, "utf8");
    const c = await secondOrder(w);
    await w.round();
    await w.round();
    expect(fs.readFileSync(file, "utf8")).toBe(before);
    expect(await said()).not.toContain(`order/${c.order.id}/received`);
    const rows = await w.h.ports.store.list(CLIENT, "alarm", () => true);
    const mine = (rows.ok ? rows.records : []).map((x) => x.record)
      .filter((a) => a.subject.includes(c.order.id));
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ owner: "account-manager" });
    expect(mine[0]!.figures).toMatch(/PAID/);
    expect(mine[0]!.figures).toContain(c.job);
    // and the one whose file is in the way
    expect(mine[0]!.figures).toContain(named ? `${w.order} (J-1)` : "J-1");
    expect(mine[0]!.figures).toContain(
      "The client has heard nothing yet: tell them");
    // nothing is said to them of this order in either language
    const lines = (await queuedMessages(records, CLIENT)).filter((m) =>
      m.key.includes(c.order.id));
    expect(lines).toEqual([]);
    // told again by the clock while nobody has acted
    const told = () => sent.filter((k) =>
      k.includes(c.order.id.toLowerCase())).length;
    const before26 = told();
    clock.add(26 * 3_600_000);
    await w.round();
    await w.round();
    expect(told()).toBeGreaterThan(before26);
    // an answer rests the row a day, never for good
    const [row] = (await w.h.ports.store.list(CLIENT, "alarm", (x) =>
      x.subject === `order-file ${c.order.id}`) as { records:
      { record: MarketingAlarm }[] }).records.map((x) => x.record);
    expect(await marketingAnswerAlarm(w.h.ports.store, CLIENT, row!.kind,
      row!.subject, w.h.time.iso(), "account-manager",
      { kind: "reason", words: "I will ring them" }))
      .toMatchObject({ ok: true });
    clock.add(26 * 3_600_000);
    await w.round();
    await w.round();
    const again = await w.h.ports.store.get(CLIENT, "alarm",
      `talk-held/${row!.subject}`);
    expect(again).toMatchObject({ ok: true });
    if (!again.ok) return;
    expect(again.record.answer).toBeUndefined();
    expect(again.record.figures).toContain("I will ring them");
    const units = await w.h.db.query("select * from marketing_queue_unit "
      + "where payload::text like $1", [`%${c.order.id}%`]).catch(() => ({
      rows: [] }));
    expect(JSON.stringify(units.rows)).not.toContain('"started"');
    await w.h.close();
  }, 120_000);

it("opening says why in a code of its own, and the same order stays ok",
  async () => {
    const w = await world("website", (dir, tools) => ({ env: {},
      order: { files: filesIn(dir), tools, makers: {},
        flow: { main: async () => undefined } } }));
    const file = path.join(w.dir, CLIENT, "order.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ client: CLIENT, orderId: "o-1",
      payments: [] }));
    const d = w.wiring.order!;
    const paid = (order: string) => ({ client: CLIENT, order, event: {
      id: "e1", amountFils: 1 }, at: "2026-12-20T09:00:00.000Z" });
    expect(await openWebsiteOrder(w.h, d, w.dir, paid("o-2")))
      .toMatchObject({ ok: false, code: "other-order" });
    expect(JSON.parse(fs.readFileSync(file, "utf8")).payments).toEqual([]);
    expect(await openWebsiteOrder(w.h, d, w.dir, paid("o-1")))
      .toMatchObject({ ok: true, opened: false });
    await w.h.close();
  }, 120_000);

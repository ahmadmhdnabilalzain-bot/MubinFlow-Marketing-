// LEDGER 4rp: a verified payment starts the website order at once: the
// call-back puts a `website-order-start` unit and the worker runs the
// order runner, with no tick and no person between. End to end over the
// built host: a paid event in, a started order out. A forged event, a
// repeat and an order with no service start nothing.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { hostServices } from "../src";
import { CLIENT, freshDb, host } from "./kit";

const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-")),
  "prices.json");
fs.writeFileSync(PRICES, JSON.stringify({ website: "2500.00" }));

async function world() {
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  process.env["MARKETING_WORKING_DAYS_FILE"] ??=
    new URL(
      "../../signup/tests/fixtures/working-days-set.json",
      import.meta.url).pathname;
  process.env["MARKETING_PAYMENTS"] = "1";
  const db = await freshDb();
  const h = await host(db);
  const started: string[] = [];
  h.useStartOrder(async (c, o) => { started.push(`${c}/${o}`);
    return { ok: true }; });
  const s = await hostServices(h).signup();
  const at = new Date().toISOString();
  const store = h.ports.store;
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const rec = await store.create(CLIENT, "document", { client: CLIENT,
    envelope: { artifact: "agency-recommendation" }, body: {} } as never);
  void rec;
  const round = () => workRound({ db, now: h.time.ms, handlers:
    h.queue.handlers, id: "w", slots: 1, settings: h.queue.settings });
  return { h, s, started, round, db, store };
}

describe("4rp: a verified payment starts the order at once", () => {
  it("queues a start unit for a paid service order, once, and the "
    + "worker runs it", async () => {
    const w = await world();
    const handler = w.h.queue.handlers["website-order-start"]!;
    expect(handler).toBeDefined();
    const unit = await w.h.queue.enqueue({ client: CLIENT,
      kind: "website-order-start", key: "order:o1",
      payload: { order: "o1" } });
    const again = await w.h.queue.enqueue({ client: CLIENT,
      kind: "website-order-start", key: "order:o1",
      payload: { order: "o1" } });
    expect(again.unit.id).toBe(unit.unit.id);
    await w.round();
    expect(w.started).toEqual([`${CLIENT}/o1`]);
    await w.h.close();
  });
  it("with no order runner joined the kind ends as not connected, "
    + "never as a failure", async () => {
    process.env["MARKETING_PAYMENTS"] = "1";
    const db = await freshDb();
    const h = await host(db);
    const u = await h.queue.enqueue({ client: CLIENT,
      kind: "website-order-start", key: "order:o2",
      payload: { order: "o2" } });
    await workRound({ db, now: h.time.ms, handlers: h.queue.handlers,
      id: "w", slots: 1, settings: h.queue.settings });
    const { getUnit } = await import("@payroll/marketing-queue");
    const got = (await getUnit(db, u.unit.id))!;
    expect(got.state).toBe("done");
    expect(JSON.stringify(got.result)).toContain("notConnected");
    await h.close();
  });
  it("the call-back of a paid service order puts the start unit, "
    + "and a forged one does not", async () => {
    const w = await world();
    const { giveRecommendation } = await import(
      "../../signup/tests/kit");
    await giveRecommendation({ host: { ports: { store: w.store } } } as
      never, CLIENT);
    const c = await w.s.flow.choose(CLIENT, "standard",
      { start: "2026-12-20", days: 45 }, "website");
    if (!c.ok) throw new Error(c.message);
    // the client confirms the brief (the signed brief, approved)
    const { loadFixture } = await import(
      "../../contract/tests/marketing-fixture");
    const f = loadFixture("client-brief");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    await w.store.create(CLIENT, "document", { client: CLIENT,
      jobNumber: c.job, envelope: { ...base, client: CLIENT, version: 1,
        status: "signed-off", signOff: { by: "account-manager",
          date: "2026-12-20" }, clientApproval: { name: "Noor",
          role: "client-owner", date: "2026-12-20", proof: "chat" } },
      body: f["body"] } as never);
    const asked = await w.s.flow.pay(CLIENT, c.order.id,
      { success: "/ok", cancel: "/no" });
    expect(asked.ok).toBe(true);
    const o = (await w.s.book.order(CLIENT, c.order.id))!;
    const session = o.session!;
    const input = w.s.pending.get(session)!;
    const ev = w.s.callPending({ id: "evt-1", kind: "paid", session,
      client: CLIENT, period: input.period, amount: input.amount,
      currency: "AED" });
    const forged = await w.s.callback(ev.body, "0".repeat(64));
    expect(forged.ok).toBe(false);
    await w.round();
    expect(w.started).toEqual([]);
    expect((await w.s.callback(ev.body, ev.signature)).ok).toBe(true);
    await w.round();
    expect(w.started).toEqual([`${CLIENT}/${c.order.id}`]);
    await w.s.callback(ev.body, ev.signature); // a repeat
    await w.round();
    expect(w.started).toHaveLength(1);
    await w.h.close();
  });
});

// A client signed up and asked to pay, over a fresh host: the signed
// call-back is in hand and `round` runs one pass of the queue's
// workers. Shared by the machine tests and the weekly six-order run.
import { listStandIn } from "./list-stand";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import {
  hostServices, loadTools, machinesOf, orderStarter, type HostDeps,
  type RunnerWiring,
} from "../src";
import { CLIENT, freshDb, host } from "./kit";

const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-")),
  "prices.json");
fs.writeFileSync(PRICES, JSON.stringify({ website: "2500.00",
  social: "900.00", search: "1200.00", logo: "600.00" }));

export async function world(service: string, wire: (dir: string,
  tools: NonNullable<Awaited<ReturnType<typeof loadTools>>>,
  h: Awaited<ReturnType<typeof host>>) =>
RunnerWiring | Promise<RunnerWiring>, deps: HostDeps = {},
  /** What the service's own pages file before payment is asked. */
  beforePay?: (w: { h: Awaited<ReturnType<typeof host>>; order: string;
    s: Awaited<ReturnType<ReturnType<typeof hostServices>["signup"]>> })
    => Promise<unknown>) {
  process.env["MARKETING_PRICES_FILE"] ??= PRICES;
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb(), deps);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "om-"));
  const tools = (await loadTools())!;
  const wiring = await wire(dir, tools, h);
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "w")));
  const s = await hostServices(h).signup();
  const store = h.ports.store, at = new Date().toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never,
    CLIENT);
  const c = await s.flow.choose(CLIENT, "standard",
    { start: "2026-12-20", days: 45 }, service);
  if (!c.ok) throw new Error(c.message);
  const { loadFixture } = await import(
    "../../contract/tests/marketing-fixture");
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: c.job, envelope: { ...base, client: CLIENT, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
  await beforePay?.({ h, s, order: c.order.id });
  const back = await listStandIn(h, CLIENT, c.order.id, service);
  const asked = await s.flow.pay(CLIENT, c.order.id,
    { success: "/ok", cancel: "/no" });
  expect(asked).toMatchObject({ ok: true });
  // the list is on file as the money arrives, else it is held; it is
  // taken back right after, so the order opens from the signed brief
  const arrive = s.callback.bind(s);
  s.callback = async (body: string, signature: string) => {
    const r = await arrive(body, signature);
    if (r.ok) await back();
    return r;
  };
  const o = (await s.book.order(CLIENT, c.order.id))!;
  const input = s.pending.get(o.session!)!;
  const ev = s.callPending({ id: "evt-1", kind: "paid", session: o.session!,
    client: CLIENT, period: input.period, amount: input.amount,
    currency: "AED" });
  const round = () => workRound({ db: h.db, now: h.time.ms, handlers:
    h.queue.handlers, id: "w", slots: 1, settings: h.queue.settings });
  return { h, s, ev, round, order: c.order.id, dir, wiring };
}

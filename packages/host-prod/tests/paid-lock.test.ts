// LEDGER 4cg, 5dw: the launch lock holds a paid client's walk until the
// owner opens it, and says so: the client once, the Operations Manager
// once. An unpaid client is told nothing.
import { TEAM_QUEUE } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { queuedMessages }
  from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { machinesOf, orderStarter } from "../src/order-machines";
import { serviceHost } from "../src/service-host";
import { CLIENT } from "./kit";
import { everyDoor, made, unpaid } from "./unpaid-doors-kit";

async function read(w: Awaited<ReturnType<typeof unpaid>>) {
  const r = pgRecords(w.h.db, w.h.time.iso);
  return { told: (await queuedMessages(r, CLIENT)).filter((m) =>
    m.key.startsWith("lock/")).length,
  matter: await r.get<{ seat: string; kind: string }>(TEAM_QUEUE,
    `${CLIENT}/launch-lock`) };
}

const walk = (w: Awaited<ReturnType<typeof unpaid>>) =>
  serviceHost(w.h).walk({ client: CLIENT, period: w.period, owner: "w",
    maxRuns: 1, parallel: 1 });

describe("the launch lock on a paid client", () => {
  it("holds the walk and tells the client and the team, once", async () => {
    const w = await unpaid("website");
    delete w.h.launch;
    await walk(w);
    expect((await read(w)).told).toBe(0);
    expect((await read(w)).matter).toBeUndefined();

    await w.s.callback(w.ev.body, w.ev.signature);
    const first = await walk(w);
    await walk(w);
    expect(first.ok).toBe(false);
    expect(made.model).toBe(0);
    const now = await read(w);
    expect(now.told).toBe(1);
    expect(now.matter).toMatchObject({ seat: "operations-manager",
      kind: "launch-lock" });
    await w.h.close();
  }, 120_000);
  it.each(["website", "organic-social", "logo-identity", "paid-social",
    "search-optimisation"])("%s: the order starter asks no machine",
    async (service) => {
      const w = await unpaid(service);
      delete w.h.launch;
      await w.s.callback(w.ev.body, w.ev.signature);
      let asked = 0;
      const machines = (await machinesOf(w.h, w.wiring, "w")).map((m) =>
        ({ ...m, owns: () => { asked += 1; return true; } }));
      const r = await orderStarter(w.h, machines)(CLIENT, w.order);
      expect(r).toMatchObject({ ok: true, message: expect.stringContaining(
        "4cg") });
      expect(asked).toBe(0);
      expect((await read(w)).told).toBe(1);
      await w.h.close();
    }, 120_000);
  // the order's own brief may be filed to its folder: no maker is called
  it.each(["website", "organic-social", "logo-identity", "paid-social",
    "search-optimisation"])("%s: no road reaches a maker", async (service) => {
    const w = await unpaid(service);
    delete w.h.launch;
    await w.s.callback(w.ev.body, w.ev.signature);
    await everyDoor(w, "paid-locked");
    expect(made).toEqual({ model: 0, fetch: 0, steps: [] });
    await w.h.close();
  }, 120_000);
});

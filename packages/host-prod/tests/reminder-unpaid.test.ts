// An order that waits at payment is reminded once a day, whatever the
// service, from the stored order alone; never a second line beside
// another watch. Stand-ins only: nothing is called or sent.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runnerSteps, runnerTick, searchWiring, type RunnerWiring }
  from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";
import { listStandIn } from "./list-stand";
import { fileForm, world as social } from "./social-world";

process.env["MF_JOBS_ROOT"] ??= fs.mkdtempSync(path.join(os.tmpdir(), "j-"));
const HOUR = 3_600_000;
const SERVICES = ["website", "logo-identity", "search-optimisation",
  "organic-social", "paid-social"];
const ON = { env: { MARKETING_PAYMENTS: "1" } } as RunnerWiring;

async function world(order: Record<string, unknown>) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  const at = h.time.iso();
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0031", strict: false, createdAt: at });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo", email: "o@demo.example", createdAt: at });
  const made = await h.ports.store.create(CLIENT, "signup-order", {
    id: "o1", client: CLIENT, tier: "standard", netFils: 100,
    grossFils: 100, creditFils: 0, state: "awaiting-payment",
    notices: [], createdAt: at, lines: [{ kind: "service",
      description: "Work", quantity: 1, unitFils: 100, netFils: 100 }],
    period: { start: "2026-12-08", end: "2027-01-06", days: 30 },
    ...order } as never);
  expect(made).toMatchObject({ ok: true });
  return { h, clock };
}

/** Three days of the runner's hourly ticks; the reminders sent. */
async function threeDays(x: Awaited<ReturnType<typeof world>>,
  w: RunnerWiring) {
  for (let hour = 0; hour < 72; hour += 1) {
    x.clock.add(HOUR);
    await runnerTick(x.h, runnerSteps(x.h, w, "w")
      .filter((s) => s.id === "scheduler"), "w");
  }
  const l = await x.h.ports.store.list(CLIENT, "client-message",
    (m) => /\/nudge-\d+$/.test(m.id));
  if (!l.ok) throw new Error("unread");
  return l.records.map((r) => ({ at: Date.parse(r.record.at),
    en: String(r.record.text.en) }));
}

const oneADay = (sent: { at: number }[]) => {
  expect(sent.length).toBeGreaterThanOrEqual(2);
  const at = sent.map((m) => m.at).sort();
  at.slice(1).forEach((t, i) =>
    expect(t - at[i]!).toBeGreaterThanOrEqual(24 * HOUR));
};

describe("an unpaid order", () => {
  it.each(SERVICES)("%s: one reminder a day", async (service) => {
    const x = await world({ service });
    const sent = await threeDays(x, ON);
    oneADay(sent);
    // their answers are still missing: they are not asked to pay yet
    expect(sent[0]!.en).not.toContain("payment");
  }, 300_000);

  it("that can be paid now is asked to pay", async () => {
    const clock = hand();
    const w = await social({ deps: { now: clock } });
    await fileForm(w.h, w.order);
    await listStandIn(w.h, CLIENT, w.order, "organic-social");
    expect(await w.s.flow.payState(CLIENT, w.order)).toEqual({ ok: true });
    const sent = await threeDays({ h: w.h, clock }, ON);
    oneADay(sent);
    expect(sent[0]!.en).toContain("complete your payment");
  }, 300_000);

  it("that waits for a logo they have ordered is not asked for it",
    async () => {
      const x = await world({ service: "organic-social" });
      const o = await x.h.ports.store.get(CLIENT, "signup-order", "o1");
      if (!o.ok) throw new Error("no order");
      await x.h.ports.store.create(CLIENT, "signup-order", { ...o.record,
        id: "o2", service: "logo-identity", state: "paid",
        paidAt: o.record.createdAt } as never);
      expect(await threeDays(x, ON)).toEqual([]);
    }, 300_000);

  it("beside another watch of the same order: still one", async () => {
    const x = await world({ service: "search-optimisation" });
    const since = x.h.time.iso();
    const search = { ...searchWiring({ ask: (async () => ({})) as never,
      rules: { seat: "performance-lead" }, now: x.h.time.iso,
      store: x.h.ports.store,
      out: os.tmpdir(), gsc: {} as never, profile: async () => "" }),
    open: async () => [{ order: "o1", since }] };
    oneADay(await threeDays(x, { ...ON, search }));
  }, 300_000);

  it.each([
    ["paid", { state: "paid", paidAt: "2026-12-08T00:00:00.000Z" }],
    ["replaced by a newer one", { replacedBy: "o2" }],
    ["money held for our team", { held: { session: "s", amountFils: 100,
      at: "2026-12-08T00:00:00.000Z", missing: false, why: "held" } }],
  ])("%s: nothing", async (_name, over) => {
    const x = await world({ service: "website", ...over });
    expect(await threeDays(x, ON)).toEqual([]);
  }, 300_000);

  it("is not asked to pay while payments are off", async () => {
    const x = await world({ tier: "study" });
    expect(await threeDays(x, { env: { MARKETING_PAYMENTS: "0" } }))
      .toEqual([]);
  }, 300_000);
});

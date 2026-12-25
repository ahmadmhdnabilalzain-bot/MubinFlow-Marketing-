// LEDGER 4wy: a logo order makes no names, strategy or packaging. An
// intake that still carries a naming or old-mark line (an older chat)
// goes straight from payment to the routes, and its zip holds neither.
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts } from "../src/logo-ports";
import { logoKitReadme } from "../src/logo-readme";
import { standInMakers, workOf } from "../src/logo-standin";
import { logoEvents, markLogoPaid, openLogoOrder, type LogoIntake }
  from "../src/logo-store";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";

const T0 = Date.parse("2026-12-21T06:00:00.000Z");
const iso = (t: number) => new Date(t).toISOString();
const pay = { paid: true, event: { id: "evt_1", amount: 150000,
  currency: "AED", at: iso(T0) } };
const OLD = { name: "Demo Bakery", feelings: "warm", uses: "shop sign",
  naming: "families in Sharjah", oldMark: "Fresh Corner" } as LogoIntake;

async function run() {
  const records = memoryRecords();
  const ev = logoEvents(records);
  const m = standInMakers(records, ev.list);
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { logoOrders: logoOrderPorts(ev, m, () => iso(T0)),
      logoClient: { events: ev } } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "logo-order")!;
  const tick = () => logoJobs(e, row, "cafe", iso(T0), "Asia/Dubai");
  await openLogoOrder(records, { client: "cafe", order: "L1",
    at: iso(T0 - 3_600_000), regulated: true, business: "Demo Bakery",
    intake: OLD });
  await markLogoPaid(records, "cafe", "L1", pay);
  return { records, ev, tick };
}

describe("a logo order reaches no naming and no packaging (4wy)", () => {
  it("no 4wy: goes from payment to the routes, delivers neither", async () => {
    const r = await run();
    await r.tick();
    await r.ev.add("cafe", "L1", { kind: "brief-approved", said: "yes",
      at: iso(T0) });
    await r.tick();
    const kinds = async () => (await r.ev.list("cafe", "L1"))
      .map((x) => x.kind);
    expect(await kinds()).toEqual(["intake", "brief-confirmed", "paid",
      "brief-written", "brief-approved", "routes"]);
    await r.ev.add("cafe", "L1", { kind: "picked", concept: "c1-1",
      at: iso(T0 - 600_000) });
    await r.tick();
    await r.ev.add("cafe", "L1", { kind: "accepted", at: iso(T0) });
    await r.tick();
    const z = (await workOf(r.records, "cafe", "L1")).zip!;
    expect((await kinds()).at(-1)).toBe("delivered");
    expect(z.paths.filter((p) => /strategy|packaging|naming/i.test(p)))
      .toEqual([]);
    expect(logoKitReadme()).not.toMatch(/strategy\/|shortlist|packaging\//i);
  }, 60_000);
});

import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts, type LogoMakers, type LogoEvents }
  from "../src/logo-ports";
import { logoState, type LogoEvent } from "../src/logo-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";
import type { JobPorts } from "../src/types";

const T0 = Date.parse("2026-12-20T06:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();
const made = (): LogoEvent[] => [{ kind: "intake" },
  { kind: "brief-confirmed" }, { kind: "paid" },
  { kind: "routes", set: 1, routes: 5, at: iso(T0) }];

function rig(start: LogoEvent[]) {
  let now = T0;
  const events = [...start];
  const ran: string[] = [];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => [...events],
    add: async (_c, _o, e) => { events.push(e); } };
  const ok = (step: string) => async () => { ran.push(step);
    return { ok: true as const }; };
  const m: LogoMakers = { brief: ok("brief"),
    routes: ok("routes"), adjust: ok("adjust"),
    revise: ok("revise"), fix: ok("fix"), kit: ok("kit"),
    gates: ok("kit-gates"), approve: ok("approval"),
    deliver: ok("delivery"), maySpend: async () => ({ ok: true }) };
  const records = sending(memoryRecords());
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { logoOrders: logoOrderPorts(ev, m, () => iso(now)),
      logoClient: { events: ev } } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        // the approval wakes the orders that waited for the logo (4lu)
        transaction: async (_c: string, fn: (tx: unknown) => unknown) =>
          fn({ get: async () => ({ ok: false }) }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "logo-order")!;
  return { events, ran, records,
    tick: () => logoJobs(e, row, "cafe", iso(now), "Asia/Dubai"),
    ask: (x: LogoEvent) => events.push(x),
    now: () => iso(now),
    hours: (h: number) => { now += h * 3_600_000; } };
}

describe("the logo order repeats a step when the client asks again", () => {
  it("a second round of feedback adjusts the concept again", async () => {
    const r = rig(made());
    r.ask({ kind: "feedback", at: r.now() });
    await r.tick();
    r.ask({ kind: "feedback", at: r.now() });
    r.hours(1);
    await r.tick();
    expect(r.ran.filter((x) => x === "adjust")).toHaveLength(2);
  });
});

describe("each new review of the logo kit has its own window", () => {
  it("a changed kit is not approved on the last review's clock",
    async () => {
      const r = rig([...made(), { kind: "picked", concept: "c1",
        at: iso(T0 - 3_600_000) }]);
      await r.records.put("logo-order-file", "cafe/L1", { client: "cafe",
        order: "L1", opened: r.now(), regulated: false });
      // what the kit maker keeps: the cards are mailed from it
      await r.records.put("logo-work", "cafe/L1", { sets: [], adjusted: 0,
        kit: {} });
      await r.tick();
      const change = async () => {
        r.ask({ kind: "revision-asked", matter: "taste", at: r.now() });
        await r.tick();
      };
      await change(); // the first final review begins
      r.hours(40);
      await change(); // a second change, 40 hours later
      r.hours(25);
      await r.tick(); // its reminder
      r.hours(10);
      await r.tick();
      expect(logoState(r.events, r.now()).step).toBe("review");
      r.hours(15); // 50 hours after the new kit: silence approves it
      await r.tick();
      expect(r.events.some((e) => e.kind === "accepted")).toBe(true);
    });
});

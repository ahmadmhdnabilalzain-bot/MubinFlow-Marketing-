// The logo order job over stand-in makers, for the client-act tests.
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts, type LogoMakers, type LogoEvents }
  from "../src/logo-ports";
import { logoState, type LogoEvent } from "../src/logo-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import type { JobPorts } from "../src/types";

export const T0 = Date.parse("2026-12-20T06:00:00Z");
export const iso = (ms: number) => new Date(ms).toISOString();

export function rig(start: LogoEvent[], o: {
  spend?: boolean; fail?: string; noBrief?: boolean } = {}) {
  let now = T0;
  const events = [...start];
  const ran: string[] = [];
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => [...events],
    add: async (_c, _o, e) => { events.push(e); } };
  const ok = (step: string) => async () => {
    ran.push(step);
    return step === o.fail ? { ok: false as const, code: "failed" as const,
      message: "boom" } : { ok: true as const };
  };
  const m: LogoMakers = { brief: async () => { ran.push("brief");
    return { ok: true as const, brief: "A bakery.", reviewer: "am" }; },
    routes: ok("routes"), adjust: ok("adjust"),
    revise: ok("revise"), fix: ok("fix"), kit: ok("kit"),
    gates: ok("kit-gates"), approve: ok("approval"),
    deliver: ok("delivery"),
    maySpend: async () => o.spend === false ? { ok: false,
      reason: "unpaid" } : { ok: true } };
  if (o.noBrief) delete (m as Partial<LogoMakers>).brief;
  const records = memoryRecords();
  const ports = logoOrderPorts(ev, m, () => iso(now));
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { logoOrders: ports } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "logo-order")!;
  return { events, ran, records, ev, makers: m, e,
    tick: () => logoJobs(e, row, "cafe", iso(now), "Asia/Dubai"),
    hours: (h: number) => { now += h * 3_600_000; } };
}
const paid: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" },
  { kind: "paid" }];
/** Paid, with the brief written and confirmed. */
export const signed: LogoEvent[] = [...paid,
  { kind: "brief-written", text: "A bakery.", by: "am", at: iso(T0) },
  { kind: "brief-approved", said: "yes", at: iso(T0) }];
export const five = (): LogoEvent => ({ kind: "routes", set: 1, routes: 5,
  at: iso(T0) });

/** A maker that gives no answer until it is up again. */
export const quietMaker = () => {
  const got: string[][] = [];
  const net = { down: true };
  return { got, net, make: async (_c: string, _o: string, s?: string[]) => {
    if (net.down) throw Object.assign(new Error("no answer"),
      { noAnswer: true });
    got.push(s ?? []);
    return { ok: true as const };
  } };
};

// The logo order's machine for this host (LEDGER 4rp, 4re, 4sy): what
// `RunnerWiring.logo` is. A verified payment opens the order's file,
// pays it through the verified event only (`paymentRecord`; the one
// writer of paid), and runs the jobs table at once, so the concepts
// are made now. The makers are the stand-ins that carry the pause of
// visual making (4tr) and the hold on judging (4ts): no picture, no
// model call, USD 0. The order's records are the host's own.
import {
  logoEvents, logoOrderPorts, markLogoPaid,
  openLogoOrder, standInMakers, runJobs, type JobPorts,
} from "@payroll/marketing-worker-service";
import { paymentRecord } from "@payroll/marketing-signup";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { OrderMachine } from "./order-machines";
import { keepLogoZip } from "./logo-zip";
import { jobsEnv } from "./runner-steps";
import type { RunnerWiring } from "./runner-steps";

export const LOGO_SERVICE = "logo-identity";

export type LogoWiring = { machine: OrderMachine;
  jobs: Partial<JobPorts> };

/** The logo order's machine and its jobs' ports. */
export function logoWiring(h: ProdHost, w: () => RunnerWiring,
  owner: string): LogoWiring {
  const records = pgRecords(h.db, h.time.iso);
  const ev = logoEvents(records);
  const makers = standInMakers(records, ev.list, keepLogoZip);
  const run = async (client: string, at: string) => (await runJobs(
    jobsEnv(h, w(), owner), client, at)).map((x) => x.slot);
  const machine: OrderMachine = { id: "logo",
    owns: async (c, o, service) => service === LOGO_SERVICE
      || (await ev.orders(c)).includes(o),
    async paid(p) {
      const acct = await h.ports.store.get(p.client, "signup-account",
        p.client);
      const business = acct.ok ? (acct.record as { business?: string })
        .business : undefined;
      const rules = await records.get<{ regulated?: boolean }>(
        "client-regulated", p.client);
      await openLogoOrder(records, { client: p.client, order: p.order,
        at: p.at, regulated: rules?.regulated ?? true,
        ...(business ? { business } : {}) });
      await markLogoPaid(records, p.client, p.order,
        paymentRecord(p.order, p.event, p.at));
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } };
  return { machine,
    jobs: { logoOrders: logoOrderPorts(ev, makers, h.time.iso),
      logoClient: { events: ev } } };
}

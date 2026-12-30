// The pilot's host as the service's host: the ports, the run capability
// and the orchestrator, built once, and the action worker if the host
// has one. The decisions file and the pilot's driver are not used.
import { marketingWorker } from "@payroll/marketing/marketing";
import type { Pilot } from "@payroll/marketing-pilot";
import type { ServiceHost } from "./types";

export function pilotHost(p: Pilot): ServiceHost {
  const worker = marketingWorker({ ...p.ports }, p.host.capabilities.worker);
  return {
    ports: p.ports, run: p.host.capabilities.run,
    payHeld: async (client) => {
      const r = await p.plan.payHeld(p.host.capabilities.billing, client);
      return r.ok ? r.paid : [];
    },
    walk: async (r) => {
      const o = p.orchestrator(r.owner, { maxRuns: r.maxRuns,
        parallel: r.parallel, quietBound: true,
        ...r.periodRuns ? { periodRuns: r.periodRuns } : {} });
      const { command } = await import(
        "../../../tools/lib/paid-answers.mjs");
      const w = await command(() =>
        o.runClient({ client: r.client, period: r.period }));
      return w.ok ? { ok: true, walk: w.walk }
        : { ok: false, message: w.message };
    },
    runDue: async () => {
      const r = await worker.runDue({});
      return r.ok ? { ok: true, ran: r.results.length }
        : { ok: false, message: r.message };
    },
  };
}

// The pilot's host as the service's host: the ports, the run capability
// and the orchestrator, built once, and the action worker if the host
// has one. The decisions file and the pilot's driver are not used.
import {
  marketingFlagger, marketingScriptedClassifier, marketingSendPass,
  marketingWorker,
} from "@payroll/marketing/marketing";
import type { Pilot } from "@payroll/marketing-pilot";
import type { ServiceHost } from "./types";

export function pilotHost(p: Pilot): ServiceHost {
  const worker = marketingWorker({ ...p.ports }, p.host.capabilities.worker);
  // the pilot has no sender: a released send ends there, and says so
  const sends = marketingSendPass({ ports: p.ports,
    flagger: marketingFlagger({ ...p.ports,
      classifier: marketingScriptedClassifier(() => undefined) }) });
  return {
    ports: p.ports, run: p.host.capabilities.run,
    walk: async (r) => {
      const o = p.orchestrator(r.owner, { maxRuns: r.maxRuns,
        parallel: r.parallel,
        quietBound: true });
      const w = await o.runClient({ client: r.client, period: r.period });
      return w.ok ? { ok: true, walk: w.walk }
        : { ok: false, message: w.message };
    },
    runDue: async () => {
      const r = await worker.runDue({});
      const all = await p.ports.store.operatorViewClientIds();
      for (const c of all.ok ? all.clients : []) await sends.runClient(c);
      return r.ok ? { ok: true, ran: r.results.length }
        : { ok: false, message: r.message };
    },
  };
}

// The stages after the documents: post-production, the client's
// approval of the post, publishing and the first report. They use
// the host's own services (the worker service's tick, the queue, the
// action worker); where a part is missing the stage says so and
// carries on with a stand-in named as one.
import { marketingWorker } from "@payroll/marketing/marketing";
import { createService, memoryRecords, pilotHost }
  from "@payroll/marketing-worker-service";
import { CLIENT } from "./client";
import type { Ctx } from "./chain";

/** One tick of the host's own service: it makes the post of a signed
 * piece and runs the action worker for what is due. */
export async function tick(c: Ctx, records = memoryRecords()) {
  const s = createService({ host: pilotHost(c.p), records });
  return s.tick();
}

export const worker = (c: Ctx) => marketingWorker({ ...c.p.ports },
  c.p.host.capabilities.worker);

export async function list(c: Ctx, what: "post" | "action" | "release") {
  const l = await c.p.ports.store.list(CLIENT, what as never);
  return l.ok ? l.records.map((r) => r.record as Record<string, any>)
    : [];
}

/** Each id the run shows, with one line naming what it stands for. The
 * test fails if an id shown is missing here, or one here is not shown. */
export const STANDINS: Record<string, string> = {
  "E2E-06": "platform figures of the demonstration connector",
  "E2E-07": "report actions as the worker takes them",
  "E2E-08": "site on a named host in place of 127.0.0.1",
  "E2E-09": "trend watch and rival study jobs as joined today",
  "E2E-10": "recorded answers, contract samples relabelled",
};

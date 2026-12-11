// The worker service's host over the production host: the ports, the
// orchestrator that walks one client, and the readers of figures. The
// walk's agent runs, the due actions and the daily and post reads are
// all units of the queue; the service only decides what is due.
import {
  marketingMeter, marketingOrchestrator,
} from "@payroll/marketing/marketing";
import {
  figuresJobs, unjoinedJobs, type JobPorts, type ServiceHost,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { budgetWait } from "./budget";
import { opened } from "./open-client";
import { assumptionReopens } from "./reopens";
import { studyJobs } from "./study";

/** The service's host: walks use the host's queued runner. */
export function serviceHost(h: ProdHost): ServiceHost {
  const meter = marketingMeter(h.ports, h.operator.read);
  return {
    ports: h.ports, run: h.capabilities.run,
    walk: async (r) => {
      const open = await opened(h, r.client);
      if (!open.ok) return open;
      const wait = await budgetWait(h, r.client, h.time.ms());
      if (wait) return { ok: false, message: wait };
      // an answer that replaced an assumed fact reopens what rests on it
      await assumptionReopens(h, r.client).catch(() => []);
      const o = marketingOrchestrator(h.ports, { run: h.capabilities.run,
        tools: h.queue.tools, meter }, { owner: r.owner, maxRuns:
          r.maxRuns, leaseSeconds: 60, parallel: r.parallel,
        quietBound: true });
      const w = await o.runClient({ client: r.client, period: r.period });
      return w.ok ? { ok: true, walk: w.walk }
        : { ok: false, message: w.message };
    },
    runDue: async () => {
      const all = await h.ports.store.operatorViewClientIds();
      if (!all.ok) return { ok: false, message: all.message };
      const slot = h.time.iso().slice(0, 16);
      for (const client of all.clients) {
        await h.queue.enqueue({ client, kind: "due-action",
          key: `due:${slot}` });
      }
      return { ok: true, ran: all.clients.length };
    },
  };
}

/** The clock's jobs: a read is a unit of the queue, put once for its
 * day or its mark; the rest keep saying "not connected" until their
 * own units are joined. */
export function serviceJobs(h: ProdHost): JobPorts {
  const f = figuresJobs({ store: h.ports.store, read: (c, i) =>
    h.ports.connector.read(c, i), now: async () => h.time.iso() });
  return { ...unjoinedJobs(), ...studyJobs(h), platforms: f.platforms,
    posts: f.posts,
    readDay: async (client, platform, day) => {
      await h.queue.enqueue({ client, kind: "daily-read",
        key: `read-day:${platform}:${day}`, payload: { platform, day } });
      return { ok: true, note: `queued ${platform} ${day}` };
    },
    readPost: async (client, post, mark = "72h") => {
      await h.queue.enqueue({ client, kind: "post-read",
        key: `read-post:${post}:${mark}`, payload: { post, mark } });
      return { ok: true, note: `queued ${post} ${mark}` };
    } };
}

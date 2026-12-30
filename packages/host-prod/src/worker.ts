// The worker process: the queue's workers and the service's ticks in
// one process, until told to stop. Any number of these may run at once
// against one database: units are taken with a lease, and the service
// holds a client with a lease of its own. The process also raises the
// alarm and alert passes by the clock, each once for its slot.
import { doorSession, runnerConsentReader } from "@payroll/marketing-runner";
import type { MarketingSupportDrafter, MarketingWatchAfter }
  from "@payroll/marketing/marketing";
import {
  intervalBeat, releasePaidHeld, runWorker,
} from "@payroll/marketing-queue";
import path from "node:path";
import {
  claudeWatchAfter, createService, spendGates, supportHook, watchAfterHook,
  type JobPorts,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { heldDoors } from "./held-doors";
import { hostId } from "./host-id";
import { pgRecords } from "./kv";
import { pause } from "./pause";
import { oneAtATime } from "./tick-lease";
import { renewPass } from "./threads-renew";
import { jobPorts } from "./job-ports";
import { wiringOf } from "./runner-wiring";
import type { RunnerWiring } from "./runner-steps";
import { serviceHost } from "./service-host";
import { hostServices } from "./services";
import {
  MARKETING_OPERATOR_BOOKS, marketingKeptApprovals,
} from "@payroll/marketing/marketing";
import { unitStopped, unitStuck } from "./stopped";

const MIN = 60_000;


/** Puts the passes that come by the clock: an alert pass each minute
 * (for the whole host), an alarm pass each hour for every client. */
export async function putPasses(h: ProdHost, now = h.time.ms()) {
  await releasePaidHeld(h.db, () => now,
    spendGates(h.ports.store, () => now).unit);
  await heldDoors(h);
  const slot = new Date(now).toISOString();
  await h.queue.enqueue({ client: "host", kind: "alert-pass",
    key: `alert:${slot.slice(0, 16)}` });
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) return 0;
  const books = new Set([...MARKETING_OPERATOR_BOOKS, h.config.holder]);
  const clients = all.clients.filter((c) => !books.has(c));
  for (const client of clients) {
    await h.queue.enqueue({ client, kind: "alarm-pass",
      key: `alarm:${slot.slice(0, 13)}` });
  }
  await renewPass(h, now);
  return clients.length;
}

/** Runs the worker until the signal aborts. */
export async function serveWorker(h: ProdHost, signal: AbortSignal,
  o: { id?: string; log?: (l: string) => void; wiring?: RunnerWiring;
    /** A proof's stand-in for the seats that answer support. */
    draft?: MarketingSupportDrafter;
    /** A proof's stand-in for the watch's two seats. */
    watchSeats?: MarketingWatchAfter;
    /** A proof watches the ports through this; the host does not. */
    watch?: (p: JobPorts) => JobPorts } = {}): Promise<void> {
  const now = h.time.ms;
  const id = o.id ?? hostId("worker");
  const host = serviceHost(h);
  const root = path.resolve(import.meta.dirname, "../../..");
  // the same ports as the runner's: one place joins them (job-ports.ts)
  const ports = jobPorts(h, o.wiring ?? await wiringOf(h));
  const jobsRoot = process.env["MF_JOBS_ROOT"] ?? path.join(root, "jobs");
  const { gate } = hostServices(h);
  const service = createService({ host,
    jobs: o.watch ? o.watch(ports) : ports, owner: id,
    single: oneAtATime(h, id),
    records: pgRecords(h.db, h.time.iso),
    // a consent read that failed is read again by the clock
    second: runnerConsentReader({ root,
      session: doorSession(h.session, { estimateUsd: 0.12,
        actions: ["client-message"] }), limits: { maxTurns: 4,
        maxSeconds: 120, maxCostMicros: 150_000 } }),
    support: supportHook(host, { root, jobs: jobsRoot,
      ...(o.draft ? { draft: o.draft } : {}) }),
    // the watch's ruled talks, the late line and a person's own answer
    watched: watchAfterHook(host,
      o.watchSeats ?? claudeWatchAfter(root, jobsRoot)),
    // a client's yes our own gate check could not finish
    kept: () => marketingKeptApprovals(h.ports, gate),
    ...(o.log ? { log: o.log } : {}) });
  const passes = (async () => {
    while (!signal.aborted) {
      await putPasses(h).catch((e) => o.log?.(String(e)));
      await pause(MIN, signal);
    }
  })();
  await Promise.all([
    runWorker({ db: h.db, now, handlers: h.queue.handlers, id,
      slots: h.config.queue.slots, idleMs: h.config.queue.idleMs,
      budgetFallback: h.config.queue.dailyBudgetMicros,
      onStopped: unitStopped(h), onStuck: unitStuck(h),
      maySpend: spendGates(h.ports.store, now).unit,
      settings: h.queue.settings, beat: intervalBeat(h.db, now,
        h.queue.settings) }, signal),
    service.run(signal), passes]);
}

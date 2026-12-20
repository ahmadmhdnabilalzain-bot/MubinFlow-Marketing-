// The worker process: the queue's workers and the service's ticks in
// one process, until told to stop. Any number of these may run at once
// against one database: units are taken with a lease, and the service
// holds a client with a lease of its own. The process also raises the
// alarm and alert passes by the clock, each once for its slot.
import {
  intervalBeat, releasePaidHeld, runWorker,
} from "@payroll/marketing-queue";
import path from "node:path";
import {
  createService, spendGates, supportHook,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { releaseBudgetHeld } from "./budget";
import { pgRecords } from "./kv";
import { socialOf } from "./runner-wiring";
import { adsDoorsOf } from "./ads-doors";
import { registerSchedule } from "./schedule-doors";
import { serviceHost, serviceJobs } from "./service-host";

const MIN = 60_000;

/** Puts the passes that come by the clock: an alert pass each minute
 * (for the whole host), an alarm pass each hour for every client. */
export async function putPasses(h: ProdHost, now = h.time.ms()) {
  await releaseBudgetHeld(h, now);
  await releasePaidHeld(h.db, () => now,
    spendGates(h.ports.store, () => now).unit);
  const slot = new Date(now).toISOString();
  await h.queue.enqueue({ client: "host", kind: "alert-pass",
    key: `alert:${slot.slice(0, 16)}` });
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) return 0;
  for (const client of all.clients) {
    await h.queue.enqueue({ client, kind: "alarm-pass",
      key: `alarm:${slot.slice(0, 13)}` });
  }
  return all.clients.length;
}

/** Runs the worker until the signal aborts. */
export async function serveWorker(h: ProdHost, signal: AbortSignal,
  o: { id?: string; log?: (l: string) => void } = {}): Promise<void> {
  const now = h.time.ms;
  const id = o.id ?? `worker-${process.pid}`;
  const host = serviceHost(h);
  await registerSchedule(h).catch((e) => o.log?.(String(e)));
  const root = path.resolve(import.meta.dirname, "../../..");
  const social = await socialOf(h, process.env).catch(() => undefined);
  // the ads order's machine, watch and step are made once per host
  const ads = await adsDoorsOf(h).catch((e) => { o.log?.(String(e));
    return undefined; });
  const service = createService({ host,
    jobs: { ...serviceJobs(h, social),
      ...(ads ? { adsOrders: ads.ports } : {}) }, owner: id,
    records: pgRecords(h.db, h.time.iso),
    support: supportHook(host, { root, jobs: process.env["MF_JOBS_ROOT"]
      ?? path.join(root, "jobs") }),
    ...(o.log ? { log: o.log } : {}) });
  const passes = (async () => {
    while (!signal.aborted) {
      await putPasses(h).catch((e) => o.log?.(String(e)));
      await new Promise<void>((done) => {
        const t = setTimeout(done, MIN);
        signal.addEventListener("abort", () => { clearTimeout(t); done(); },
          { once: true });
      });
    }
  })();
  await Promise.all([
    runWorker({ db: h.db, now, handlers: h.queue.handlers, id,
      slots: h.config.queue.slots, idleMs: h.config.queue.idleMs,
      budgetFallback: h.config.queue.dailyBudgetMicros,
      maySpend: spendGates(h.ports.store, now).unit,
      settings: h.queue.settings, beat: intervalBeat(h.db, now,
        h.queue.settings) }, signal),
    service.run(signal), passes]);
}

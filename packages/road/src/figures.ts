// The days: the clock moves a day at a time, the worker service takes
// its tick (its jobs are units of the queue), the passes by the clock
// are put, and the queue is served until it is quiet. The agents'
// answers (an alarm, a learning note) go through the real tool host.
import { marketingTaskId, marketingTodoOf }
  from "@payroll/marketing/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingTask } from "@payroll/contract";
import { putPasses } from "@payroll/marketing-host-prod";
import { BUILD_DONE, serviceHost, serviceJobs }
  from "@payroll/marketing-host-prod";
import { createService } from "@payroll/marketing-worker-service";
import { pgRecords } from "../../host-prod/src/kv";
import type { World } from "./world";

/** The service of the worker process, over the host. */
export function openService(w: World) {
  return createService({ host: serviceHost(w.h, BUILD_DONE),
    jobs: serviceJobs(w.h),
    records: pgRecords(w.h.db, w.h.time.iso), owner: "road-service" });
}
export type Service = ReturnType<typeof openService>;

/** Serves the queue until no unit waits or runs. */
export async function drain(w: World, ms = 60_000) {
  const until = Date.now() + ms;
  for (;;) {
    const r = await w.h.db.query("select count(*)::int as n from "
      + "queue_units where state = 'running' or (state = 'queued' and "
      + "not_before_ms <= $1)", [w.time.ms()]);
    if (Number(r.rows[0]!.n) === 0) return;
    if (Date.now() > until) throw new Error("the queue did not quiet");
    await new Promise((f) => setTimeout(f, 20));
  }
}

/** One day: the clock moves, the passes are put, the service ticks,
 * the queue is served. Returns what the tick did. */
export async function oneDay(w: World, svc: Service, hours = 24) {
  w.time.advanceHours(hours);
  await putPasses(w.h, w.time.ms());
  // the service puts its due-action unit under a key made of the
  // machine's own minute, so a clock that jumps would be deduplicated;
  // the road puts it under the host clock's minute
  const all = await w.ports.store.operatorViewClientIds();
  for (const c of all.ok ? all.clients : []) {
    await w.h.queue.enqueue({ client: c, kind: "due-action",
      key: `due:${w.time.iso().slice(0, 16)}` });
  }
  const report = await svc.tick();
  await drain(w);
  return report;
}

/** A tool host for one agent's task of a client (a task record, as
 * the orchestrator would have made it). */
export async function asAgent(w: World, client: string, agent: string,
  artifact: string, period: string, piece?: string) {
  const key = piece ?? `k-${agent}`;
  const step = { kind: "start", artifact, version: 1, period, by: agent,
    key } as MarketingStep;
  const task = { id: marketingTaskId(client, step), client,
    agent: agent as never, artifact: artifact as never, step: "start",
    version: 1, key, todo: marketingTodoOf(step),
    builtFrom: [], period, state: "running" as const,
    createdAt: w.time.iso() } as MarketingTask;
  const made = await w.ports.store.create(client, "task", task);
  if (!made.ok && made.code !== "exists") throw new Error(made.message);
  const host = (w.h.queue.tools as unknown as { forRun: (r: unknown) =>
    { call: (n: string, i: unknown) => Promise<any> } })
    .forRun({ client, agent, task, step });
  return host;
}

/** WHERE THE ROAD ENTERS WHAT A PART WOULD HAVE LEFT. The targets the
 * performance lead's `targets_project` would store from the client's
 * own 28 days and the leaders' median; no leader is readable here (gap
 * 7), so the road enters one row, with its basis written in it. */
export async function enterTargets(w: World, client: string,
  period: string, startsOn: string) {
  const row = { measure: "Reach", platform: "instagram", unit: "count",
    baseline: { value: 3000, spanDays: 28, reading: "28 days, scaled" },
    low: { d30: 3300, d60: 3600, d90: 3900 },
    high: { d30: 3600, d60: 4200, d90: 4800 },
    basis: "an estimate from the account's own 28 days",
    readBy: "daily reach" };
  const r = await w.ports.store.create(client, "targets", { client,
    period, version: 1, startsOn, tiers: [{ tier: "standard", rows: [row],
      noBasisYet: [] }], chosen: "standard", computedAt: w.time.iso() } as
    never);
  if (!r.ok) throw new Error(r.message);
}

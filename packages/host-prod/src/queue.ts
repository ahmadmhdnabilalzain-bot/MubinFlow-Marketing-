// The queue of the host: the table of kinds (data), the settings it
// gives the queue, the handler of each kind, `enqueue` as the one door
// for work, and the runner port that turns every agent run into a unit
// and waits for it. Several processes may serve one queue.
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { finishRunner } from "@payroll/marketing-finish";
import { queuedFinishJobs } from "./finish-jobs";
import {
  marketingFinishAct, marketingFixture, marketingFlagger,
  type FinishPayload, type FinishRunner, marketingScriptedClassifier,
  marketingToolHost, marketingRefuse, marketingOk,
  type MarketingCapabilities, type MarketingPorts, type MarketingRunner,
} from "@payroll/marketing/marketing";
import {
  enqueue, getUnit, limitRowsFor, setLimits, QUEUE_DEFAULTS,
  PRIORITY, type Handler, type QueueSettings, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { createRunner, type ModelSession } from "@payroll/marketing-runner";
import type { AlertBook, HealthPort, Notifier } from "@payroll/marketing-watch";
import { MarketingOperatorSettings } from "@payroll/contract";
import { DEFAULT_KINDS, type HostConfig } from "./config";
import { agentHandler, kindHandlers } from "./handlers";
import type { KindBounds } from "./health";
import type { PartBook } from "./parts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const MIN = 60_000, HOUR = 60 * MIN;

/** The table of kinds as the configuration gives it, or the default. */
export function kindTable(c: HostConfig) {
  const kinds = c.kinds ?? DEFAULT_KINDS;
  const bounds: KindBounds = Object.fromEntries(kinds.map((k) =>
    [k.kind, { personFacing: k.priority >= PRIORITY.person,
      boundMs: k.priority >= PRIORITY.person ? 10 * MIN : 6 * HOUR }]));
  const settings: QueueSettings = { ...QUEUE_DEFAULTS,
    leaseMs: c.queue.leaseMs, kinds: Object.fromEntries(kinds.map((k) =>
      [k.kind, k.perClient])) };
  return { kinds, bounds, settings };
}

export type NewWork = { client: string; kind: string; key?: string;
  payload?: unknown; notBeforeMs?: number };

export type HostQueue = ReturnType<typeof buildQueue>;

type Push = (w: NewWork) => Promise<{ unit: Unit }>;

export type QueueDeps = { config: HostConfig; db: SqlRunner;
  /** A finishing runner in place of the edit suite's (tests). */
  finishRunner?: FinishRunner;
  ports: MarketingPorts; cap: MarketingCapabilities; session: ModelSession;
  root?: string; ids: () => string; now: () => number; parts: PartBook;
  alerts: { port: HealthPort; book: AlertBook; notifiers: Notifier[] };
  callback?: (body: string, sig: string) => Promise<{ ok: boolean }> };

/** What one agent run may take from the vendor, before it starts. */
export const RUN_PLAN = { requests: 1, inputTokens: 40_000,
  outputTokens: 12_000, costCeilingMicros: 5_000_000 } as const;

export function buildQueue(d: QueueDeps) {
  const { kinds, bounds, settings } = kindTable(d.config);
  const known = new Set(kinds.map((k) => k.kind));
  const prio = Object.fromEntries(kinds.map((k) => [k.kind, k.priority]));
  const push = async (w: NewWork) => {
    if (!known.has(w.kind)) throw new Error(`no such kind: ${w.kind}`);
    return enqueue(d.db, d.now, { id: `u-${d.ids()}-${randomUUID()
      .slice(0, 8)}`, client: w.client, kind: w.kind,
    priority: prio[w.kind]!, ...(w.key ? { uniqueKey: w.key } : {}),
    payload: w.payload ?? null,
    ...(w.notBeforeMs ? { notBeforeMs: w.notBeforeMs } : {}) });
  };
  const operator = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const clock = d.ports.clock;
  const flagger = marketingFlagger({ ...d.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const finish = finishWiring(d, push);
  const tools = marketingToolHost(d.ports, flagger, { pricing: async () => {
    const day = await clock.localDate();
    const r = day.ok ? await d.ports.rates.rateOn(day.date) : null;
    return r?.ok ? { multiplier: operator.multiplier, rate: r.rate } : null;
  }, ...(finish ? { finish: { runner: finish.runner, jobs: finish.jobs } }
    : {}) });
  const real: MarketingRunner = createRunner({ root: d.root ?? ROOT,
    limits: { maxTurns: 60, maxSeconds: 900, maxCostMicros:
      RUN_PLAN.costCeilingMicros }, clock, ids: d.ids,
    session: d.session, sink: { event: () => undefined } });
  const model = d.config.vendors.model;
  const handlers: Record<string, Handler> = kindHandlers({ ports: d.ports,
    cap: d.cap, now: () => new Date(d.now()).toISOString(),
    figures: { store: d.ports.store, read: (c, i) =>
      d.ports.connector.read(c, i), now: async () =>
      new Date(d.now()).toISOString() }, alerts: d.alerts,
    ...(d.callback ? { callback: d.callback } : {}),
    ...(finish ? { finish: finish.act } : {}),
    agent: agentHandler(real, () => tools as never, () => ({ needs: [{
      vendor: `anthropic:${model.name}`, keyId: "default", want: {
        requests: RUN_PLAN.requests, "input-tokens": RUN_PLAN.inputTokens,
        "output-tokens": RUN_PLAN.outputTokens } }],
    costCeilingMicros: RUN_PLAN.costCeilingMicros })) });
  return { settings, kinds, bounds, handlers, enqueue: push, tools,
    runner: queuedRunner(d.db, push, d.now),
    /** The vendor limits and budgets the queue binds the kinds by. */
    init: async () => {
      if (model.on) await setLimits(d.db, limitRowsFor(model.name,
        model.tier));
      d.parts.on("queue", `${kinds.length} kinds; ${settings.leaseMs} ms `
        + "leases");
    } };
}

/** The finishing of the host: the runner of the edit suite, the jobs
 * held by the queue and the work a worker does for an act. None where
 * the configuration does not switch it on. */
function finishWiring(d: QueueDeps, push: Push) {
  const f = d.config.finishing.runner;
  if (!f.on) { d.parts.off("finishing:runner"); return null; }
  const runner = d.finishRunner ?? finishRunner({ files: d.ports.files,
    ...(f.python ? { python: f.python } : {}),
    ...(f.work ? { work: f.work } : {}) });
  d.parts.on("finishing:runner", "film_finish on the edit suite; each "
    + "act is a queued unit");
  return { runner, jobs: queuedFinishJobs(d.db, push, d.now),
    act: (p: FinishPayload) => marketingFinishAct({ ports: d.ports,
      runner }, p) };
}

/** The runner port of the host: a run is a unit of the kind
 * `agent-run`; this waits for it and hands back the run it made. */
export function queuedRunner(db: SqlRunner,
  push: (w: NewWork) => Promise<{ unit: Unit }>, now: () => number,
  o: { pollMs?: number; waitMs?: number } = {}): MarketingRunner {
  return { run: async (client, { task }) => {
    const unit = await place(push, client, task);
    const until = now() + (o.waitMs ?? 30 * MIN);
    for (;;) {
      const u = await getUnit(db, unit.id);
      if (u?.state === "done") {
        const run = (u.result as { run?: unknown } | null)?.run;
        return run ? marketingOk({ run: run as never })
          : marketingRefuse("unavailable", "the run left no record");
      }
      if (u?.state === "failed" || u?.state === "held") {
        return marketingRefuse("unavailable", `the run did not finish: `
          + `${u.state === "held" ? u.heldReason : u.lastCause}`);
      }
      if (now() > until) return marketingRefuse("unavailable",
        "the run is still waiting in the queue");
      await new Promise((r) => setTimeout(r, o.pollMs ?? 250));
    }
  } };
}

/** The unit of a task: a failed or held one is not reused, a new one
 * takes its place under the next key, so a retry can happen. */
async function place(push: (w: NewWork) => Promise<{ unit: Unit }>,
  client: string, task: { id: string }): Promise<Unit> {
  let unit!: Unit;
  for (let i = 0; i < 5; i++) {
    unit = (await push({ client, kind: "agent-run", payload: { task },
      key: i === 0 ? `run:${task.id}` : `run:${task.id}:r${i}` })).unit;
    if (unit.state !== "failed" && unit.state !== "held") break;
  }
  return unit;
}

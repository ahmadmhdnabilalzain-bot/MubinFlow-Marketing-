// The queue of the host: the table of kinds (data), the settings it
// gives the queue, the handler of each kind, `enqueue` as the one door
// for work, and the runner port that turns every agent run into a unit
// and waits for it. Several processes may serve one queue.
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { queuedFinishJobs } from "./finish-jobs";
import {
  marketingFinishAct, marketingFlagger, marketingScriptedClassifier,
  type FinishPayload,
  marketingToolHost, marketingMeter, marketingRefuse,
  marketingOk,
  type MarketingCapabilities, type MarketingPorts, type MarketingRunner,
} from "@payroll/marketing/marketing";
import {
  enqueue, getUnit, unitByKey, limitRowsFor, setLimits, QUEUE_DEFAULTS,
  PRIORITY, type Handler, type QueueSettings, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { withPictures } from "@payroll/marketing-vision";
import {
  createRunner, storedServices, type ModelSession,
} from "@payroll/marketing-runner";
import type { AlertBook, HealthPort, Notifier } from "@payroll/marketing-watch";
import type { MarketingOperatorSettings } from "@payroll/contract";
import { DEFAULT_KINDS, lendMax, type HostConfig } from "./config";
import { agentHandler, kindHandlers } from "./handlers";
import { loggedAll } from "./error-log";
import { PAIR } from "../../../tools/lib/claude-pair.mjs";
import { withJobCap } from "./job-usage";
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
  const lend = c.queue.lendClient ?? lendMax(c.queue.slots);
  const settings: QueueSettings = { ...QUEUE_DEFAULTS,
    leaseMs: c.queue.leaseMs,
    ...(lend > 0 ? { lendClient: lend } : {}),
    kinds: Object.fromEntries(kinds.map((k) =>
      [k.kind, k.perClient])) };
  return { kinds, bounds, settings };
}

export type NewWork = { client: string; kind: string; key?: string;
  payload?: unknown; notBeforeMs?: number };

export type HostQueue = ReturnType<typeof buildQueue>;

export type QueueDeps = { config: HostConfig; db: SqlRunner;
  ports: MarketingPorts; cap: MarketingCapabilities; session: ModelSession;
  settings: () => Promise<MarketingOperatorSettings>;
  root?: string;
  /** Where the pictures of the tools are written for the model to see;
   * a fresh folder under the system's temporary one if unset. */
  picturesDir?: string; ids: () => string; now: () => number; parts: PartBook;
  time?: unknown;
  alerts: { port: HealthPort; book: AlertBook; notifiers: Notifier[] };
  callback?: (body: string, sig: string) => Promise<{ ok: boolean }>;
  startOrder?: (client: string, order: string) =>
  Promise<{ ok: boolean; message?: string }>;
  /** The profile study step of a content order (see `Work.study`). */
  study?: (client: string, order: string) =>
  Promise<{ ok: boolean; message?: string }>;
  /** A real host: a making or reviewing step needs the full search. */
  strictSearch?: boolean;
  /** The real parts the tools reach: brand kit, senders, finishing,
   * the speed test. */
  tools?: Pick<Parameters<typeof marketingToolHost>[2], "parts" | "finish"
    | "speed" | "firstShot" | "workspace" | "orderForms"> };

/** What one agent run may take from the vendor, before it starts; the
 * cost ceiling is the configuration's (`queue.runCeilingMicros`). */
export const RUN_PLAN = { requests: 1, inputTokens: 40_000,
  outputTokens: 12_000 } as const;

/** The unit door: a kind from the table, its priority, one key. */
function door(d: QueueDeps, prio: Record<string, number>) {
  return async (w: NewWork) => {
    if (!(w.kind in prio)) throw new Error(`no such kind: ${w.kind}`);
    return enqueue(d.db, d.now, { id: `u-${d.ids()}-${randomUUID()
      .slice(0, 8)}`, client: w.client, kind: w.kind,
    priority: prio[w.kind]!, ...(w.key ? { uniqueKey: w.key } : {}),
    payload: w.payload ?? null,
    ...(w.notBeforeMs ? { notBeforeMs: w.notBeforeMs } : {}) });
  };
}

const flaggerOf = (d: QueueDeps) => marketingFlagger({ ...d.ports,
  classifier: marketingScriptedClassifier(() => undefined) });

/** The tool host an agent run works through. */
function toolsOf(d: QueueDeps) {
  const clock = d.ports.clock;
  const flagger = flaggerOf(d);
  const pricing = async () => {
    const day = await clock.localDate();
    const r = day.ok ? await d.ports.rates.rateOn(day.date) : null;
    return r?.ok ? { rate: r.rate } : null;
  };
  // every render is an attempt the meter counts and sizes (4k, 4i)
  const meter = marketingMeter(d.ports, d.settings);
  const host = marketingToolHost(d.ports, flagger, { ...d.tools,
    pricing, meter });
  // The pictures a tool makes reach the model as images (`site_look`,
  // `site_check`, `web_capture`, `media_render`, `media_make`).
  return withPictures(host, d.ports.files, d.picturesDir
    ?? mkdtempSync(path.join(tmpdir(), "mubinflow-pictures-")));
}

/** The run a tool host was made for; it travels in the unit's payload
 * so that the worker can make the same host (`forRun`) on its side. */
const RUN = Symbol("tool-run");
type Inner = ReturnType<typeof toolsOf>;
type RunOf = Parameters<Inner["forRun"]>[0];

/** The same tool host, marking each host it makes with its run. */
function tracked(inner: Inner): Inner {
  return { forRun: (run) => Object.assign(inner.forRun(run),
    { [RUN]: run }) };
}

const noRun = { call: async () => ({ ok: false as const,
  code: "unavailable" as const, message: "the unit carries no run for "
  + "its tools" }) };

/** The handler of `agent-run`, over the real runner. */
function agentOf(d: QueueDeps, inner: Inner): Handler {
  const jobsRoot = d.config.jobs?.root;
  const made: MarketingRunner = createRunner({ root: d.root ?? ROOT,
    limits: { maxTurns: 60, maxSeconds: 900, maxCostMicros:
      d.config.queue.runCeilingMicros }, clock: d.ports.clock, ids: d.ids,
    session: d.session, sink: { event: () => undefined },
    strictSearch: d.strictSearch === true,
    services: storedServices(d.ports.store),
    ...(jobsRoot ? { jobsRoot } : {}) });
  const real = jobsRoot ? withJobCap(made, d.ports.store, jobsRoot) : made;
  const tools = (u: { payload: unknown }) => {
    const run = (u.payload as { run?: RunOf } | null)?.run;
    return (run ? inner.forRun(run) : noRun) as never;
  };
  // each run is held against the limit of its own agent's model
  return agentHandler(real, tools, (u) => ({ needs: [{
    vendor: `anthropic:${modelOfAgent(d.config, u)}`, keyId: "default", want: {
      requests: RUN_PLAN.requests, "input-tokens": RUN_PLAN.inputTokens,
      "output-tokens": RUN_PLAN.outputTokens } }],
  costCeilingMicros: d.config.queue.runCeilingMicros }));
}

/** The model the agent of a run is seated on (org/runtime.json); the
 * configured default where the roster names none. */
function modelOfAgent(config: QueueDeps["config"], u: Unit): string {
  const agent = (u.payload as { task?: { agent?: string } } | null)?.task
    ?.agent ?? "";
  const roster = JSON.parse(readFileSync(path.join(ROOT,
    "org/runtime.json"), "utf8")) as { models: Record<string, string> };
  return roster.models[agent] ?? config.vendors.model.name;
}

/** Finishing on the queue: the host's runner joined to jobs the queue
 * holds (each act a unit of the kind `finish-act`, with a lease), and
 * the work a worker does for an act. None where the host has no
 * runner. */
function finishOf(d: QueueDeps, push: ReturnType<typeof door>) {
  const f = d.tools?.finish;
  const runner = f?.runner;
  if (!f || !runner) return null;
  const jobs = queuedFinishJobs(d.db, push, d.now);
  return { host: { ...f, jobs },
    act: (p: FinishPayload) => marketingFinishAct({ ports: d.ports,
      runner }, p) };
}

export function buildQueue(d: QueueDeps) {
  const { kinds, bounds, settings } = kindTable(d.config);
  const push = door(d, Object.fromEntries(kinds.map((k) =>
    [k.kind, k.priority])));
  const finish = finishOf(d, push);
  const inner = toolsOf(finish ? { ...d, tools: { ...d.tools,
    finish: finish.host } } : d), tools = tracked(inner);
  const iso = () => new Date(d.now()).toISOString();
  const handlers: Record<string, Handler> = loggedAll(kindHandlers({
    ports: d.ports,
    cap: d.cap, now: iso, agent: agentOf(d, inner), alerts: d.alerts,
    figures: { store: d.ports.store, read: (c, i) =>
      d.ports.connector.read(c, i), now: async () => iso() },
    ...(finish ? { finish: finish.act } : {}),
    ...(d.callback ? { callback: d.callback } : {}),
    ...(d.startOrder ? { startOrder: d.startOrder } : {}),
    ...(d.study ? { study: d.study } : {}) }), iso);
  const model = d.config.vendors.model;
  return { settings, kinds, bounds, handlers, enqueue: push, tools,
    runner: queuedRunner(d.db, push, d.now, { tools: RUN,
      waitMs: d.config.queue.runWaitMs,
      background: d.config.queue.background }),
    /** The vendor limits and budgets the queue binds the kinds by. */
    init: async () => {
      if (model.on) {
        await setLimits(d.db, PAIR.flatMap((m) =>
          limitRowsFor(m, model.tier)));
      }
      d.parts.on("queue", `${kinds.length} kinds; ${settings.leaseMs} ms `
        + "leases");
    } };
}

/** The runner port of the host: a run is a unit of the kind
 * `agent-run`; this waits for it and hands back the run it made. */
export function queuedRunner(db: SqlRunner,
  push: (w: NewWork) => Promise<{ unit: Unit }>, now: () => number,
  o: { pollMs?: number; waitMs?: number; tools?: symbol;
    background?: boolean } = {}): MarketingRunner {
  return { run: async (client, { task, tools }) => {
    const run = o.tools ? (tools as unknown as Record<symbol, unknown>)
      ?.[o.tools] : undefined;
    const unit = await place(push, client, task, run);
    const until = now() + (o.waitMs ?? 30 * MIN);
    for (;;) {
      const u = await getUnit(db, unit.id);
      const ended = endOf(u);
      if (ended) return ended;
      // the run goes on in the queue; a later pass takes it up
      if (o.background) return marketingRefuse("pending", "the run is "
        + "in the queue");
      if (now() > until) return u && (u.startedMs === null
        || (u.state === "held" && waits(u.heldReason)))
        ? marketingRefuse("not-started", "the run is still waiting in "
          + "the queue")
        : marketingRefuse("unavailable", "the run started and did not "
          + "finish in time");
      await new Promise((r) => setTimeout(r, o.pollMs ?? 250));
    }
  },
  /** What became of the run placed for a task; the unit that `place`
   * would take, found without placing one. */
  collect: async (client, task) => {
    let u: Unit | null = null;
    for (let i = 0; i < 5; i++) {
      const found = await unitByKey(db, client, i === 0 ? `run:${task.id}`
        : `run:${task.id}:r${i}`);
      if (!found) break;
      u = found;
      if (u.state !== "failed" && u.state !== "held") break;
    }
    if (u === null) return undefined;
    return endOf(u) ?? marketingRefuse("pending", "the run is in the queue");
  } };
}

/** A unit held for the day's budget or for payment is not failed: it
 * waits, and goes by itself. */
const waits = (reason: string | null): boolean =>
  /^(budget|payment):/.test(reason ?? "");

type Ended = ReturnType<MarketingRunner["run"]> extends Promise<infer A>
  ? A : never;

/** A unit's end as the runner answers it, or nothing while it goes on. */
function endOf(u: Unit | null): Ended | undefined {
  if (u?.state === "done") {
    const run = (u.result as { run?: unknown } | null)?.run;
    return run ? marketingOk({ run: run as never })
      : marketingRefuse("unavailable", "the run left no record");
  }
  const budgetHeld = u?.state === "held" && waits(u.heldReason);
  if (u?.state === "failed" || (u?.state === "held" && !budgetHeld)) {
    return marketingRefuse("unavailable", `the run did not finish: `
      + `${u.state === "held" ? u.heldReason : u.lastCause}`);
  }
  return undefined;
}

/** The unit of a task: a failed or held one is not reused, a new one
 * takes its place under the next key, so a retry can happen. */
async function place(push: (w: NewWork) => Promise<{ unit: Unit }>,
  client: string, task: { id: string }, run?: unknown): Promise<Unit> {
  let unit!: Unit;
  for (let i = 0; i < 5; i++) {
    unit = (await push({ client, kind: "agent-run",
      payload: { task, ...(run ? { run } : {}) },
      key: i === 0 ? `run:${task.id}` : `run:${task.id}:r${i}` })).unit;
    if (unit.state !== "failed" && unit.state !== "held") break;
  }
  return unit;
}

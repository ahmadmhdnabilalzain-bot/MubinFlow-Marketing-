// The queue of the host: the table of kinds (data), the settings it
// gives the queue, the handler of each kind, `enqueue` as the one door
// for work, and the runner port that turns every agent run into a unit
// and waits for it. Several processes may serve one queue.
import { rowSeat } from "@payroll/contract";
import { runSpendSink } from "./run-spend";
import { marketingDayPeriodKey } from "@payroll/contract";
import {
  marketingPeriodAt, marketingTalkStuck,
} from "@payroll/marketing/marketing";
import type { LongRun } from "@payroll/marketing-runner";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { queuedFinishJobs } from "./finish-jobs";
import { oneBuy, queuedRunner } from "./queue-runner";
import {
  marketingFinishAct, marketingFlagger, marketingScriptedClassifier,
  type FinishPayload,
  marketingToolHost, marketingMeter,
  type MarketingCapabilities, type MarketingPorts, type MarketingRunner,
} from "@payroll/marketing/marketing";
import { type AnswerKeep,
  enqueue, limitRowsFor, setLimits, QUEUE_DEFAULTS,
  PRIORITY, type Handler, type QueueSettings, type Unit,
} from "@payroll/marketing-queue";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { withPictures } from "@payroll/marketing-vision";
import {
  createRunner, storedAnswers, type ModelSession,
} from "@payroll/marketing-runner";
import type { AlertBook, HealthPort, Notifier } from "@payroll/marketing-watch";
import type { MarketingOperatorSettings } from "@payroll/contract";
import { rowNameOf } from "./work-names";
import { dayBook } from "./day-reads";
import { actionRows } from "./action-rows";
import { pgRecords } from "./kv";
import {
  agentOfUnit, DEFAULT_KINDS, lendMax, type HostConfig,
} from "./config";
import { agentHandler, kindHandlers } from "./handlers";
import { loggedAll } from "./error-log";
import { PAIR } from "../../../tools/lib/claude-pair.mjs";
import { withJobCap, unheardRow } from "./job-usage";
import type { KindBounds } from "./health";
import type { PartBook } from "./parts";
import { servicesOrRow } from "./services-held";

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
  /** The model's kept answers, cleared when a run's end is written. */
  answers?: AnswerKeep;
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
  /** The real parts the tools reach: brand kit, senders, finishing,
   * the speed test. */
  tools?: Pick<Parameters<typeof marketingToolHost>[2], "parts" | "finish"
    | "speed" | "firstShot" | "workspace" | "looker"> };

/** What one agent run may take from the vendor, before it starts; the
 * cost ceiling is the configuration's (`queue.runCeilingMicros`). */
export const RUN_PLAN = { requests: 1, inputTokens: 40_000,
  outputTokens: 12_000 } as const;

/** The unit door: a kind from the table, its priority, one key. */
function door(d: QueueDeps, prio: Record<string, number>) {
  return async (w: NewWork) => {
    if (!(w.kind in prio)) throw new Error(`no such kind: ${w.kind}`);
    // no unit without its agent; in production it is queued all the same
    rowSeat(agentOfUnit(w, d.config.kinds), `the unit of kind ${w.kind}`);
    // a unit that cannot name its work is refused here, loudly
    rowNameOf(w);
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

/** A run past an hour or two hundred turns goes to the operations
 * manager's seat once, while it goes on. */
export async function longRunUp(ports: MarketingPorts, a: LongRun) {
  const t = await ports.clock.now();
  if (!t.ok) return false;
  const day = t.instant.slice(0, 10);
  return marketingTalkStuck(ports.store, a.client, `long-run/${a.run}`,
    `run ${a.run} of ${a.agent}: ${a.turns} turns, ${a.seconds} s, USD `
      + `${(a.costMicros / 1e6).toFixed(2)} so far, still going. Last `
      + `words: ${a.last || "none"}`,
    // a client with no period begun is told of all the same
    { now: t.instant, jobNumber: a.jobNumber, period:
      await marketingPeriodAt(ports.store, a.client, day)
        ?? marketingDayPeriodKey(day) });
}

/** The handler of `agent-run`, over the real runner. */
function agentOf(d: QueueDeps, inner: Inner): Handler {
  const jobsRoot = d.config.jobs?.root;
  const made: MarketingRunner = createRunner({ root: d.root ?? ROOT,
    limits: { maxTurns: 60, maxSeconds: 900, maxCostMicros:
      d.config.queue.runCeilingMicros }, clock: d.ports.clock, ids: d.ids,
    session: d.session,
    sink: runSpendSink(d.db, () => new Date(d.now()).toISOString()),
    onLong: (a) => { void longRunUp(d.ports, a); },
    services: servicesOrRow(d.ports.store, () => new Date(d.now())
      .toISOString()), talks: d.ports.store,
    answers: storedAnswers(d.ports.store),
    ...(jobsRoot ? { jobsRoot } : {}) });
  const real = jobsRoot ? withJobCap(made, d.ports.store, jobsRoot) : made;
  const tools = (u: { payload: unknown }) => {
    const run = (u.payload as { run?: RunOf } | null)?.run;
    return (run ? inner.forRun(run) : noRun) as never;
  };
  // each run is held against the limit of its own agent's model
  const handler = agentHandler(real, tools, (u) => ({ needs: [{
    vendor: `anthropic:${modelOfAgent(d.config, u)}`, keyId: "default", want: {
      requests: RUN_PLAN.requests, "input-tokens": RUN_PLAN.inputTokens,
      "output-tokens": RUN_PLAN.outputTokens } }],
  costCeilingMicros: d.config.queue.runCeilingMicros }),
  unheardRow(d.ports.store, () => new Date(d.now()).toISOString()));
  const answers = d.answers;
  if (!answers) return handler;
  return { ...handler, ended: async (u) => {
    const id = (u.payload as { task?: { id?: string } } | null)?.task?.id;
    if (id) await answers.drop(id);
  } };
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
  const kept = async (c: string, run: string) =>
    (await d.ports.store.get(c, "agent-run", run)).ok;
  const records = pgRecords(d.db, iso);
  const handlers: Record<string, Handler> = loggedAll(kindHandlers({
    days: dayBook(d.db, records, iso),
    actions: actionRows(d.ports.store, { records } as never, iso),
    ports: d.ports, cap: d.cap, now: iso, alerts: d.alerts,
    agent: oneBuy(agentOf(d, inner), d.db, kept),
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
      background: d.config.queue.background, kept }),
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

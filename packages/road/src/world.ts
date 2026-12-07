// The road's world: the production host on an in-process PostgreSQL,
// its queue served by a worker loop, scripted vendors behind the
// connector seams, a clock the test moves. Services are the product's
// own, made over the host's ports.
import {
  marketingBilling, marketingChanges, marketingFixture, marketingFlagger,
  marketingIntake, marketingMeter, marketingOrchestrator, marketingPlan,
  marketingQueue, marketingScriptedClassifier, marketingSetup,
  marketingSwitches, type MarketingIntakeReader,
} from "@payroll/marketing/marketing";
import { MarketingOperatorSettings } from "@payroll/contract";
import { getUnit, workRound } from "@payroll/marketing-queue";
import {
  buildHost, parseConfig, type HostConfigInput, type ProdHost,
} from "@payroll/marketing-host-prod";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { MarketingTask } from "@payroll/contract";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRunner } from "@payroll/marketing-runner";
import { agentHandler } from "../../host-prod/src/handlers";
import { scriptedSession } from "./agents";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
import { makeTime } from "./time";

export const ENV = { MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4),
  X_APP_ID: "x-app-id-0001", X_APP_SECRET: "x-app-secret-0001",
  META_APP_ID: "meta-app-id-0001", META_APP_SECRET: "meta-app-secret-1",
  TT_APP_ID: "ck-road-0001", TT_APP_SECRET: "tt-app-secret-0001",
  STRIPE_KEY: "sk_test_0001", HOOK: "whsec_0001" };

/** The road's configuration: two platforms and the payment provider
 * on and stored; the rest named and off. */
export const ROAD_CONFIG: HostConfigInput = {
  secrets: { "x-id": "X_APP_ID", "x-secret": "X_APP_SECRET",
    "tt-id": "TT_APP_ID", "tt-secret": "TT_APP_SECRET",
    "meta-id": "META_APP_ID", "meta-secret": "META_APP_SECRET",
    "stripe-key": "STRIPE_KEY", "stripe-hook": "HOOK" },
  connectors: {
    x: { on: true, app: { idSecret: "x-id", secretSecret: "x-secret" } },
    tiktok: { on: true, app: { idSecret: "tt-id",
      secretSecret: "tt-secret" } },
  },
  vendors: { stripe: { on: true, keySecret: "stripe-key",
    webhookSecret: "stripe-hook" } },
  notifier: { kind: "scripted" },
  queue: { leaseMs: 120_000, dailyBudgetMicros: 200_000_000, slots: 6,
    idleMs: 50 },
};

const plainText: MarketingIntakeReader = async (i) => {
  try { return { ok: true, text: new TextDecoder("utf-8", { fatal: true })
    .decode(i.bytes) }; } catch { return { ok: false,
    reason: "unreadable" }; }
};

/** The road's configuration once the operator turns Meta on. */
export const ROAD_WITH_META: HostConfigInput = { ...ROAD_CONFIG,
  connectors: { ...ROAD_CONFIG.connectors, meta: { on: true,
    app: { idSecret: "meta-id", secretSecret: "meta-secret" } } } };

export type RoadOptions = { db: SqlRunner; start: string;
  config?: HostConfigInput;
  http?: Record<string, unknown>; root?: string };

/** Opens the world. `stop()` ends the worker loop and the host. */
export async function openWorld(o: RoadOptions) {
  const time = makeTime(o.start);
  const hooks: { callback?: (b: string, s: string) =>
    Promise<{ ok: boolean }> } = {};
  const seen: MarketingTask[] = [];
  const said: { tool: string; text: string }[] = [];
  const c = parseConfig(o.config ?? ROAD_CONFIG);
  if (!c.ok) throw new Error(c.message);
  const r = await buildHost(c.config, { db: o.db, env: ENV,
    clock: time, now: () => time.ms(), session: scriptedSession(seen, said),
    callback: (b, s) => hooks.callback ? hooks.callback(b, s)
      : Promise.resolve({ ok: false }),
    http: (o.http ?? {}) as never, sleep: async () => undefined });
  if (!r.ok) throw new Error(r.message);
  const h: ProdHost = r.host;
  // GAP: the host's `ports.runner` is still the memory host's; the
  // queue's own runner (`h.queue.runner`) is put in here by the road.
  // GAP: the queue's unit carries the task only, and the agent
  // handler hands the runner the tool host's factory, which has no
  // `call`. The road keeps the step of each task the orchestrator
  // makes a tool host for, and runs the unit with a host made for
  // that run, as the orchestrator itself would have.
  const steps = new Map<string, unknown>();
  const tools = h.queue.tools as unknown as { forRun: (r: any) =>
    any };
  const forRun = tools.forRun.bind(tools);
  tools.forRun = (run) => { steps.set(run.task.id, run.step);
    return forRun(run); };
  const real = createRunner({ root: ROOT, limits: { maxTurns: 60,
    maxSeconds: 900, maxCostMicros: 5_000_000 }, clock: time,
  ids: h.ids, session: scriptedSession(seen, said),
  sink: { event: () => undefined } });
  const base = h.queue.handlers["agent-run"]!;
  const handlers = { ...h.queue.handlers, "agent-run": agentHandler(real,
    (u) => { const task = (u.payload as { task: any }).task;
      return forRun({ client: u.client, agent: task.agent, task,
        step: steps.get(task.id) }); }, (u) => base.plan(u)) };
  const ports = { ...h.ports, runner: h.queue.runner };
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const read = async () => settings;
  const meter = marketingMeter(ports, read);
  const billing = marketingBilling(ports, h.capabilities.billing, read);
  const stop = new AbortController();
  const loop = (async () => {
    while (!stop.signal.aborted) {
      const n = await workRound({ db: h.db, now: () => time.ms(),
        handlers, id: "road-worker",
        slots: h.config.queue.slots, settings: h.queue.settings,
        budgetFallback: h.config.queue.dailyBudgetMicros })
        .catch(() => 0);
      if (n === 0) await new Promise((f) => setTimeout(f, 20));
    }
  })();
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  void flagger;
  return {
    h, ports, time, seen, said, hooks, meter, billing,
    services: { queue: marketingQueue(ports, read),
      switches: marketingSwitches(ports), setup: marketingSetup(ports),
      intake: marketingIntake(ports, { reader: plainText }),
      changes: marketingChanges(ports),
      plan: marketingPlan(ports, billing, h.capabilities.billing) },
    orchestrator: (owner: string, more: { maxRuns?: number;
      parallel?: number; quietBound?: boolean } = {}) =>
      marketingOrchestrator(ports, { run: h.capabilities.run,
        tools: h.queue.tools, meter }, { owner, maxRuns: 200,
        leaseSeconds: 60, parallel: 4, ...more }),
    signIn: (who: { userId: string; name: string; role: string },
      client: string | null) => {
      const s = (h as unknown as { test: { identity: { signIn: (
        w: unknown, c: string | null) => { ok: boolean; session: string;
          message?: string } } } }).test.identity.signIn(who, client);
      if (!s.ok) throw new Error(s.message);
      return s.session;
    },
    waitUnit: async (id: string, ms = 20_000) => {
      const until = Date.now() + ms;
      for (;;) {
        const u = await getUnit(h.db, id);
        if (u && ["done", "failed", "held"].includes(u.state)) return u;
        if (Date.now() > until) throw new Error(`unit ${id} did not end`);
        await new Promise((f) => setTimeout(f, 20));
      }
    },
    stop: async () => { stop.abort(); await loop; await h.close(); },
  };
}
export type World = Awaited<ReturnType<typeof openWorld>>;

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
import { workRound } from "@payroll/marketing-queue";
import {
  buildHost, parseConfig, type HostConfigInput, type ProdHost,
} from "@payroll/marketing-host-prod";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { MarketingTask } from "@payroll/contract";
import { scriptedSession } from "./agents";
import { makeTime } from "./time";

export const ENV = { MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4),
  X_APP_ID: "x-app-id-0001", X_APP_SECRET: "x-app-secret-0001",
  META_APP_ID: "meta-app-id-0001", META_APP_SECRET: "meta-app-secret-1",
  STRIPE_KEY: "sk_test_0001", HOOK: "whsec_0001" };

/** The road's configuration: two platforms and the payment provider
 * on and stored; the rest named and off. */
export const ROAD_CONFIG: HostConfigInput = {
  secrets: { "x-id": "X_APP_ID", "x-secret": "X_APP_SECRET",
    "meta-id": "META_APP_ID", "meta-secret": "META_APP_SECRET",
    "stripe-key": "STRIPE_KEY", "stripe-hook": "HOOK" },
  connectors: {
    x: { on: true, app: { idSecret: "x-id", secretSecret: "x-secret" } },
    meta: { on: true, app: { idSecret: "meta-id",
      secretSecret: "meta-secret" } },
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

export type RoadOptions = { db: SqlRunner; start: string;
  http?: Record<string, unknown>; root?: string };

/** Opens the world. `stop()` ends the worker loop and the host. */
export async function openWorld(o: RoadOptions) {
  const time = makeTime(o.start);
  const seen: MarketingTask[] = [];
  const c = parseConfig(ROAD_CONFIG);
  if (!c.ok) throw new Error(c.message);
  const r = await buildHost(c.config, { db: o.db, env: ENV,
    clock: time, now: () => time.ms(), session: scriptedSession(seen),
    http: (o.http ?? {}) as never, sleep: async () => undefined });
  if (!r.ok) throw new Error(r.message);
  const h: ProdHost = r.host;
  const ports = h.ports;
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const read = async () => settings;
  const meter = marketingMeter(ports, read);
  const billing = marketingBilling(ports, h.capabilities.billing, read);
  const stop = new AbortController();
  const loop = (async () => {
    while (!stop.signal.aborted) {
      const n = await workRound({ db: h.db, now: () => time.ms(),
        handlers: h.queue.handlers, id: "road-worker",
        slots: h.config.queue.slots, settings: h.queue.settings })
        .catch(() => 0);
      if (n === 0) await new Promise((f) => setTimeout(f, 20));
    }
  })();
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  void flagger;
  return {
    h, ports, time, seen, meter, billing,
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
    stop: async () => { stop.abort(); await loop; await h.close(); },
  };
}
export type World = Awaited<ReturnType<typeof openWorld>>;

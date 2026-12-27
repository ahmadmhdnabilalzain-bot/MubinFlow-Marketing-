// The road's world: the production host on an in-process PostgreSQL,
// its queue served by a worker loop, scripted vendors behind the
// connector seams, a clock the test moves. The product's services are
// the host's own (`hostServices`): the road makes none.
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import { getUnit, workRound } from "@payroll/marketing-queue";
import {
  buildHost, hostServices, parseConfig, type HostConfigInput,
  type ProdHost,
} from "@payroll/marketing-host-prod";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { scriptedSession } from "./scripts";
import { makeTime } from "./time";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");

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

/** The road's configuration once the operator turns Meta on. */
export const ROAD_WITH_META: HostConfigInput = { ...ROAD_CONFIG,
  connectors: { ...ROAD_CONFIG.connectors, meta: { on: true,
    app: { idSecret: "meta-id", secretSecret: "meta-secret" } } } };

export type RoadOptions = { db: SqlRunner; start: string;
  config?: HostConfigInput; http?: Record<string, unknown>;
  /** Watches the final films; without one, none is watched. */
  viewer?: ((now: () => string) => unknown) | undefined };

/** Opens the world. `stop()` ends the worker loop and the host. */
export async function openWorld(o: RoadOptions) {
  const time = makeTime(o.start);
  const seen: MarketingTask[] = [];
  const said: { tool: string; text: string }[] = [];
  const c = parseConfig(o.config ?? ROAD_CONFIG);
  if (!c.ok) throw new Error(c.message);
  const r = await buildHost(c.config, { db: o.db, env: ENV,
    now: () => time.ms(), root: ROOT, session: scriptedSession(seen, said),
    http: (o.http ?? {}) as never, sleep: async () => undefined });
  if (!r.ok) throw new Error(r.message);
  const h: ProdHost = r.host;
  if (o.viewer) Object.assign(h.ports, { viewer: o.viewer(time.iso) });
  const services = hostServices(h, { signup: {
    now: () => new Date(time.ms()) } });
  const stop = new AbortController();
  const loop = (async () => {
    while (!stop.signal.aborted) {
      const n = await workRound({ db: h.db, now: () => time.ms(),
        handlers: h.queue.handlers, id: "road-worker",
        slots: h.config.queue.slots, settings: h.queue.settings,
        budgetFallback: h.config.queue.dailyBudgetMicros })
        .catch(() => 0);
      if (n === 0) await new Promise((f) => setTimeout(f, 20));
    }
  })();
  return {
    h, ports: h.ports, time, seen, said, services,
    orchestrator: services.orchestrator,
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

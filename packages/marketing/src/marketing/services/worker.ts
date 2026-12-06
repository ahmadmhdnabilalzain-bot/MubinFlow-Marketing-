// The action worker: the only code that carries an outward action
// out on a platform. It takes the ports it needs and the worker
// capability, asks the engine, and acts on the answer. Every method
// parses its input at the door and answers `ok` or a refusal.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { MarketingClientId, MarketingId } from "@payroll/contract";
import {
  marketingHolds, marketingOk, marketingParse, marketingRefuse,
  type MarketingAnswer, type MarketingWorkerCapability,
} from "../ports";
import {
  marketingWorkerOne, marketingWorkerOrder, marketingWorkerShared,
  marketingWorkerRetry, marketingWorkerToday,
} from "./worker-clients";
import type { MarketingWorkerResult } from "./worker-finish";
import { marketingWorkerConfirm } from "./worker-confirm";
import type { MarketingWorkerDeps } from "./worker-tell";

export type { MarketingWorkerDeps } from "./worker-tell";
export type {
  MarketingWorkerOutcome, MarketingWorkerResult,
} from "./worker-finish";

/** Why a worker method refused. */
export type MarketingWorkerCode =
  | "invalid-input" | "not-permitted" | "unavailable"
  | "not-found" | "not-waiting";

/** What a caller may set. */
export type MarketingWorkerOptions = {
  /** The retry schedule to use while the operator's settings, held
   * under `operatorHolder`, give none. */
  retryMinutes?: readonly number[];
  /** The id the operator's settings are stored under. */
  operatorHolder?: string;
  /** Seconds a client's run lease lasts between renewals. */
  leaseSeconds?: number;
};

type R<T extends object> = Promise<MarketingAnswer<T, MarketingWorkerCode>>;

/** The action worker's methods. */
export interface MarketingWorker {
  /** Runs what is due for every client, the least recently served first. */
  runDue(input: Record<string, never>):
  R<{ results: MarketingWorkerResult[] }>;
  /** Runs what is due for one client. */
  runClient(input: { client: string }):
  R<{ results: MarketingWorkerResult[] }>;
  /** Confirms a post its holder had to confirm, when the platform
   * says it is public. */
  confirmHolder(input: { client: string; action: string }):
  R<{ confirmed: boolean }>;
}

const RETRY = [5, 30, 120] as const;
const Run = z.strictObject({});
const Client = z.strictObject({ client: MarketingClientId });
const Confirm = z.strictObject({ client: MarketingClientId,
  action: MarketingId });
const no = (code: MarketingWorkerCode, message: string) =>
  marketingRefuse(code, message);

type Deps = MarketingWorkerDeps;
type Lock = { owner: string; ttlSeconds: number };
type Seen = { c: NonNullable<Awaited<ReturnType<
  typeof marketingWorkerToday>>>; clients: string[] };

async function view(deps: Deps, retry: readonly number[], lock: Lock):
Promise<Seen | undefined> {
  const [c, all] = await Promise.all([marketingWorkerToday(deps, retry, lock),
    deps.store.operatorViewClientIds()]);
  return c && all.ok ? { c, clients: all.clients } : undefined;
}

async function runAll(deps: Deps, cap: MarketingWorkerCapability,
  retry: readonly number[], lock: Lock) {
  const v = await view(deps, retry, lock);
  if (!v) return no("unavailable", "no clock or clients");
  const appDone = await marketingWorkerShared(deps, v.clients);
  const results: MarketingWorkerResult[] = [];
  for (const client of await marketingWorkerOrder(deps, v.clients)) {
    results.push(...await marketingWorkerOne(v.c, cap, client, appDone));
  }
  return marketingOk({ results });
}

async function runOneClient(deps: Deps, cap: MarketingWorkerCapability,
  retry: readonly number[], lock: Lock, client: string) {
  const v = await view(deps, retry, lock);
  if (!v) return no("unavailable", "no clock or clients");
  const appDone = await marketingWorkerShared(deps, v.clients);
  return marketingOk({ results: await marketingWorkerOne(v.c, cap,
    client, appDone) });
}

async function confirm(deps: Deps, retry: readonly number[], lock: Lock,
  v: { client: string; action: string }) {
  const c = await marketingWorkerToday(deps, retry, lock);
  return c ? marketingWorkerConfirm(c, v.client, v.action)
    : no("unavailable", "no clock");
}

const retryFor = (deps: Deps, o: MarketingWorkerOptions) =>
  marketingWorkerRetry(deps, o.operatorHolder ?? "marketing-operator",
    o.retryMinutes ?? RETRY);

/** Makes the worker. Only the host passes it the capability. */
export function marketingWorker(
  deps: MarketingWorkerDeps, cap: MarketingWorkerCapability,
  options: MarketingWorkerOptions = {},
): MarketingWorker {
  const retryOf = () => retryFor(deps, options);
  const lock = { owner: `worker-${randomUUID()}`,
    ttlSeconds: options.leaseSeconds ?? 120 };
  const may = () => marketingHolds(cap, "worker");
  return {
    runDue: async (input) => {
      const p = marketingParse(Run, input, "invalid-input");
      if (!p.ok) return p;
      return may() ? runAll(deps, cap, await retryOf(), lock)
        : no("not-permitted", "no worker capability");
    },
    runClient: async (input) => {
      const p = marketingParse(Client, input, "invalid-input");
      if (!p.ok) return p;
      return may() ? runOneClient(deps, cap, await retryOf(), lock,
        p.value.client)
        : no("not-permitted", "no worker capability");
    },
    confirmHolder: async (input) => {
      const p = marketingParse(Confirm, input, "invalid-input");
      if (!p.ok) return p;
      return may() ? confirm(deps, await retryOf(), lock, p.value)
        : no("not-permitted", "no worker capability");
    },
  };
}

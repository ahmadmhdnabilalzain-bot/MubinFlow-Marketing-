// The action worker: the only code that carries an outward action
// out on a platform. It takes the ports it needs and the worker
// capability, asks the engine, and acts on the answer. Every method
// parses its input at the door and answers `ok` or a refusal.
import { marketingApart } from "./record-apart";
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
  R<{ results: MarketingWorkerResult[]; held?: true }>;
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
    await marketingApart({ store: deps.store, holder: client,
      now: () => new Date().toISOString() }, client,
    { kind: "publishing", id: client }, async () => {
      const r = await marketingWorkerOne(v.c, cap, client, appDone);
      if (r !== "held") results.push(...r);
    });
  }
  return marketingOk({ results });
}

async function runOneClient(deps: Deps, cap: MarketingWorkerCapability,
  retry: readonly number[], lock: Lock, client: string) {
  const v = await view(deps, retry, lock);
  if (!v) return no("unavailable", "no clock or clients");
  const appDone = () => marketingWorkerShared(deps, v.clients);
  const r = await marketingWorkerOne(v.c, cap, client, appDone);
  // held by another pass: nothing of this one's was done
  return marketingOk(r === "held" ? { results: [], held: true as const }
    : { results: r });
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

/** Parses the input at the door and runs the method; nothing a port
 * does, and nothing in the input, makes a method throw. */
async function door<S extends z.ZodType, T extends object>(
  schema: S, input: unknown,
  then: (v: z.infer<S>) => Promise<MarketingAnswer<T, MarketingWorkerCode>>,
): Promise<MarketingAnswer<T, MarketingWorkerCode>> {
  let p: ReturnType<typeof marketingParse<S, MarketingWorkerCode>>;
  try {
    p = marketingParse(schema, input, "invalid-input");
  } catch {
    return no("invalid-input", "the input could not be read");
  }
  if (!p.ok) return p;
  try {
    return await then(p.value);
  } catch (e) {
    console.error(`[worker] a port failed: ${String(e)}`);
    return no("unavailable", "a port failed");
  }
}

/** Makes the worker. Only the host passes it the capability. */
export function marketingWorker(
  deps: MarketingWorkerDeps, cap: MarketingWorkerCapability,
  options: MarketingWorkerOptions = {},
): MarketingWorker {
  const retryOf = () => retryFor(deps, options);
  // one owner for each run: two runs of one process are two workers, and
  // the run lease keeps the second from the first's client
  const lock = () => ({ owner: `worker-${randomUUID()}`,
    ttlSeconds: options.leaseSeconds ?? 120 });
  const may = <T extends object>(f: () => Promise<
    MarketingAnswer<T, MarketingWorkerCode>>) =>
    marketingHolds(cap, "worker") ? f()
      : Promise.resolve(no("not-permitted", "no worker capability"));
  return {
    runDue: (input) => door(Run, input, () => may(async () =>
      runAll(deps, cap, await retryOf(), lock()))),
    runClient: (input) => door(Client, input, (v) => may(async () =>
      runOneClient(deps, cap, await retryOf(), lock(), v.client))),
    confirmHolder: (input) => door(Confirm, input, (v) => may(async () =>
      confirm(deps, await retryOf(), lock(), v))),
  };
}

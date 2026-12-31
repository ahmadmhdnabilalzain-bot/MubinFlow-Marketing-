// What the worker does across clients: the day's date and time, the
// quota the whole application shares, and who is served first.
import type { MarketingAction } from "@payroll/contract";
import { marketingWorkerLease, marketingWorkerRunLeased }
  from "./worker-run";
import { marketingWorkerSweep } from "./worker-sweep";
import type { MarketingWorkerCtx } from "./worker-finish";
import { marketingWorkerDoneAt, marketingWorkerLastServed }
  from "./worker-spend";
import type { MarketingWorkerDeps } from "./worker-tell";
import type { MarketingWorkerCapability } from "../ports";

/** The run's own context: the deps, the instant and the day. */
export type MarketingWorkerToday = MarketingWorkerCtx & { today: string };

/** For what is read over all clients: one whose actions cannot be read
 * adds nothing and stops no other; its own run throws and tells. */
async function actionsOf(deps: MarketingWorkerDeps, client: string):
Promise<MarketingAction[]> {
  const none = (why: unknown): MarketingAction[] => {
    console.error(`[worker] actions of ${client} unread: ${String(why)}`);
    return [];
  };
  try {
    const r = await deps.store.list(client, "action");
    return r.ok ? r.records.map((x) => x.record) : none(r.code);
  } catch (e) {
    if ((e as { away?: boolean }).away) throw e;
    return none(e);
  }
}

/** The instant and the Gulf date, or nothing when the clock fails. */
export async function marketingWorkerToday(
  deps: MarketingWorkerDeps, retryMinutes: readonly number[],
  lock: { owner: string; ttlSeconds: number },
): Promise<MarketingWorkerToday | undefined> {
  const [n, d] = await Promise.all([deps.clock.now(),
    deps.clock.localDate()]);
  return n.ok && d.ok ? { deps, now: n.instant, owner: "", retryMinutes,
    lock, today: d.date } : undefined;
}

/** When each platform's actions were carried out, over all clients. */
export async function marketingWorkerShared(
  deps: MarketingWorkerDeps, clients: string[],
): Promise<Record<string, string[]>> {
  const done: Record<string, string[]> = {};
  for (const c of clients) {
    const all = await actionsOf(deps, c);
    for (const p of new Set(all.flatMap((a) => a.platform ?? []))) {
      done[p] = [...done[p] ?? [], ...marketingWorkerDoneAt(all, p)];
    }
  }
  return done;
}

/** Clients in rotation: the least recently served first. */
export async function marketingWorkerOrder(
  deps: MarketingWorkerDeps, clients: string[],
): Promise<string[]> {
  const last = await Promise.all(clients.map(async (c) => [c,
    marketingWorkerLastServed(await actionsOf(deps, c)) ?? ""] as const));
  return last.sort((x, y) => x[1].localeCompare(y[1])
    || x[0].localeCompare(y[0])).map((x) => x[0]);
}

/** The application's done-times, or the way to read them: read only
 * when a client has actions to run, so a client with none costs no
 * read of the other clients' actions. */
export type MarketingWorkerAppDone =
  Record<string, string[]> | (() => Promise<Record<string, string[]>>);

/** Sweeps, leases and runs one client's due actions under the client's
 * run lease. A client another worker holds is "held"; a port that fails
 * is thrown to the caller, never an empty run. */
export async function marketingWorkerOne(
  c: MarketingWorkerToday, cap: MarketingWorkerCapability, client: string,
  appDone: MarketingWorkerAppDone,
) {
  const got = await c.deps.store.acquireRunLease(cap, client, c.lock);
  if (!got.ok) {
    if (got.code === "lease-held") return "held" as const;
    throw new Error(`the run lease cannot be had: ${got.code}`);
  }
  try {
    const swept = await marketingWorkerSweep(c, client);
    const l = await marketingWorkerLease(c, client);
    if (!l.ok) throw new Error(`the due actions cannot be leased: ${l.code}`);
    if (l.leased.length === 0) return swept;
    return [...swept, ...await marketingWorkerRunLeased(c, cap, client,
      c.today, l.leased, typeof appDone === "function" ? await appDone()
        : appDone)];
  } finally {
    await c.deps.store.releaseRunLease(cap, client,
      { owner: c.lock.owner }).catch((e: unknown) =>
      console.error(`the run lease of ${client} is not released: ${e}`));
  }
}

/** The retry schedule: the operator's latest settings, else `fallback`.
 * A schedule that cannot be read is the fallback, never none. */
export async function marketingWorkerRetry(
  deps: MarketingWorkerDeps, holder: string, fallback: readonly number[],
): Promise<readonly number[]> {
  const l = await deps.store.list(holder, "operator-settings")
    .catch(() => undefined);
  const top = l?.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.version - b.version).pop() : undefined;
  return top ? top.settings.retryMinutes : fallback;
}

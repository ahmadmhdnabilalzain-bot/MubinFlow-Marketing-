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

async function actionsOf(deps: MarketingWorkerDeps, client: string):
Promise<MarketingAction[]> {
  const r = await deps.store.list(client, "action")
    .catch(() => undefined);
  return r?.ok ? r.records.map((x) => x.record) : [];
}

/** The instant and the Gulf date, or nothing when the clock fails. */
export async function marketingWorkerToday(
  deps: MarketingWorkerDeps, retryMinutes: readonly number[],
): Promise<MarketingWorkerToday | undefined> {
  const [n, d] = await Promise.all([deps.clock.now(),
    deps.clock.localDate()]);
  return n.ok && d.ok ? { deps, now: n.instant, owner: "", retryMinutes,
    today: d.date } : undefined;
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

/** The clients being run now, by any worker in this process: one run
 * per client at a time. */
// contract: missing. The Store has no lease on a client's run, so this
// holds only within one process; the claim step guards the rest.
const RUNNING = new Set<string>();

/** Sweeps, leases and runs one client's due actions. A client another
 * worker is running is skipped. */
export async function marketingWorkerOne(
  c: MarketingWorkerToday, cap: MarketingWorkerCapability, client: string,
  appDone: Record<string, string[]>,
) {
  if (RUNNING.has(client)) return [];
  RUNNING.add(client);
  try {
    const swept = await marketingWorkerSweep(c, client);
    const l = await marketingWorkerLease(c, client);
    if (!l.ok || l.leased.length === 0) return swept;
    return [...swept, ...await marketingWorkerRunLeased(c, cap, client,
      c.today, l.leased, appDone)];
  } catch {
    return [];
  } finally {
    RUNNING.delete(client);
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

// What the worker does across clients: the day's date and time, the
// quota the whole application shares, and who is served first.
import type { MarketingAction } from "@payroll/contract";
import { marketingWorkerLease, marketingWorkerRunLeased }
  from "./worker-run";
import type { MarketingWorkerCtx } from "./worker-finish";
import { marketingWorkerDoneOn, marketingWorkerLastServed }
  from "./worker-spend";
import type { MarketingWorkerDeps } from "./worker-tell";
import type { MarketingWorkerCapability } from "../ports";

/** The run's own context: the deps, the instant and the day. */
export type MarketingWorkerToday = MarketingWorkerCtx & { today: string };

async function actionsOf(deps: MarketingWorkerDeps, client: string):
Promise<MarketingAction[]> {
  const r = await deps.store.list(client, "action");
  return r.ok ? r.records.map((x) => x.record) : [];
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

/** Actions done today for each platform, over all clients. */
export async function marketingWorkerShared(
  deps: MarketingWorkerDeps, clients: string[], today: string,
): Promise<Record<string, number>> {
  const done: Record<string, number> = {};
  for (const c of clients) {
    for (const a of await actionsOf(deps, c)) {
      if (!a.platform) continue;
      done[a.platform] = (done[a.platform] ?? 0)
        + marketingWorkerDoneOn([a], a.platform, today);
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

/** Leases and runs one client's due actions. */
export async function marketingWorkerOne(
  c: MarketingWorkerToday, cap: MarketingWorkerCapability, client: string,
  appDone: Record<string, number>,
) {
  const l = await marketingWorkerLease(c, client);
  if (!l.ok || l.leased.length === 0) return [];
  return marketingWorkerRunLeased(c, cap, client, c.today, l.leased,
    appDone);
}

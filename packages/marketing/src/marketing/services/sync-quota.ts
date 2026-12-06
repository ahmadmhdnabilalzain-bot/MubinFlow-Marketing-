// Quotas: Sync's reads are spread so that no platform's quota is
// passed. The window and the count are the engine's; what the worker
// has done is read from the Store (its done actions), and what Sync
// itself has read is counted here, in this instance's memory.
import { marketingQuotaCount } from "@payroll/engine/marketing";
import { marketingWorkerDoneAt } from "./worker-spend";
import type { MarketingSyncPorts } from "./sync-types";

/** Takes `reads` from a platform's quota windows if they fit. */
export type MarketingSyncGate = (
  client: string, platform: string, reads: number,
) => Promise<boolean>;

type Used = { client: string; platform: string; at: string };

async function workerDone(
  p: MarketingSyncPorts, clients: string[], platform: string,
): Promise<string[] | null> {
  const out: string[] = [];
  for (const c of clients) {
    const l = await p.store.list(c, "action");
    if (!l.ok) return null;
    out.push(...marketingWorkerDoneAt(l.records.map((r) => r.record),
      platform));
  }
  return out;
}

/** Makes the gate. A quota that cannot be read is a quota passed;
 * a platform that states none has nothing to pass. */
export function syncQuotaGate(p: MarketingSyncPorts): MarketingSyncGate {
  const mine: Used[] = [];
  return async (client, platform, reads) => {
    const now = await p.clock.now();
    const caps = await p.store.list(client, "capability",
      (c) => c.platform === platform && c.quota !== undefined);
    if (!now.ok || !caps.ok || !Number.isInteger(reads)) return false;
    for (const { record: c } of caps.records) {
      const q = c.quota!;
      const shared = q.heldBy === "application";
      const all = shared ? await p.store.operatorViewClientIds() : null;
      if (all && !all.ok) return false;
      const clients = all && all.ok ? [...new Set([client, ...all.clients])]
        : [client];
      const done = await workerDone(p, clients, platform);
      if (!done) return false;
      const own = mine.filter((u) => u.platform === platform
        && (shared || u.client === client)).map((u) => u.at);
      const used = marketingQuotaCount(q.per, now.instant,
        [...done, ...own]);
      if (!(used + reads <= q.amount)) return false;
    }
    for (let i = 0; i < reads; i++) {
      mine.push({ client, platform, at: now.instant });
    }
    return true;
  };
}

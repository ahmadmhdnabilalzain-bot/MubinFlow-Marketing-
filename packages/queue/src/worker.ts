// A worker process: takes units with a lease, runs them at most
// `slots` at a time, and asks again. Any number of these may run at
// once, in one process or many; the database decides who gets what.
import { claim } from "./claim";
import { execute, type ExecDeps } from "./execute";
import { QUEUE_DEFAULTS, type QueueSettings } from "./types";

export type WorkerOptions = ExecDeps & { id: string; slots: number;
  idleMs?: number; settings?: QueueSettings;
  sleep?: (ms: number) => Promise<void>;
  /** Told what became of each unit, for the operator's tally. */
  onDone?: (kind: string, client: string, how: string) => void };

/** One round: claims what fits and runs it; the number run. */
export async function workRound(o: WorkerOptions, busy = 0):
Promise<number> {
  const free = o.slots - busy;
  if (free <= 0) return 0;
  const units = await claim(o.db, o.now, o.id, free,
    o.settings ?? QUEUE_DEFAULTS,
    async (u) => o.onStopped?.(u, "lease-lost"));
  await Promise.all(units.map(async (u) => {
    const how = await execute(o, u);
    o.onDone?.(u.kind, u.client, how);
  }));
  return units.length;
}

/** Runs rounds until the signal aborts. */
export async function runWorker(o: WorkerOptions, signal: AbortSignal):
Promise<void> {
  const sleep = o.sleep ?? ((ms) => new Promise((f) => setTimeout(f, ms)));
  while (!signal.aborted) {
    const n = await workRound(o).catch(() => 0);
    if (n === 0) await sleep(o.idleMs ?? 2000);
  }
}

// A worker process: takes units with a lease, runs them at most
// `slots` at a time, and asks again. Any number of these may run at
// once, in one process or many; the database decides who gets what.
import { claim } from "./claim";
import { execute, stopped, type ExecDeps } from "./execute";
import { QUEUE_DEFAULTS, type QueueSettings, type Unit } from "./types";

export type WorkerOptions = ExecDeps & { id: string; slots: number;
  idleMs?: number; settings?: QueueSettings;
  sleep?: (ms: number) => Promise<void>;
  /** Told what became of each unit, for the operator's tally. */
  onDone?: (kind: string, client: string, how: string) => void };

/** One round: claims what fits and runs it; the number run. */
export async function workRound(o: WorkerOptions, busy = 0):
Promise<number> {
  const units = await claimed(o, o.slots - busy);
  await Promise.all(units.map((u) => runUnit(o, u)));
  return units.length;
}

const claimed = async (o: WorkerOptions, free: number) => free <= 0 ? []
  : claim(o.db, o.now, o.id, free, o.settings ?? QUEUE_DEFAULTS,
    async (u) => stopped(o, u, "lease-lost"));

async function runUnit(o: WorkerOptions, u: Unit) {
  const how = await execute(o, u);
  o.onDone?.(u.kind, u.client, how);
}

/** Runs until the signal aborts. A slot is filled as soon as it is
 * free: a slow unit holds its own slot and no other. The units still
 * running at the end are waited for. */
export async function runWorker(o: WorkerOptions, signal: AbortSignal):
Promise<void> {
  const sleep = o.sleep ?? ((ms) => new Promise((f) => setTimeout(f, ms)));
  const running = new Set<Promise<void>>();
  while (!signal.aborted) {
    const n = await fill(o, running).catch(() => 0);
    if (n === 0 || running.size >= o.slots) {
      await Promise.race([...running, sleep(o.idleMs ?? 2000)]);
    }
  }
  await Promise.all(running);
}

/** Claims for the free slots and starts what it got. */
async function fill(o: WorkerOptions, running: Set<Promise<void>>):
Promise<number> {
  const units = await claimed(o, o.slots - running.size);
  for (const u of units) {
    const one: Promise<void> = runUnit(o, u).catch(() => undefined)
      .finally(() => running.delete(one));
    running.add(one);
  }
  return units.length;
}

// A worker process: takes units with a lease, runs them at most
// `slots` at a time, and asks again. Any number of these may run at
// once, in one process or many; the database decides who gets what.
import { claim } from "./claim";
import { heartbeat } from "./lease";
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
    async (u) => stopped(o, u, u.lastCause ?? "lease-lost"));

async function runUnit(o: WorkerOptions, u: Unit) {
  const how = await execute(o, u);
  o.onDone?.(u.kind, u.client, how);
}

type Running = Map<Promise<void>, { u: Unit; renewed: number }>;

/** Runs until the signal aborts. A slot is filled as soon as it is
 * free: a slow unit holds its own slot and no other. The units still
 * running at the end are waited for. */
export async function runWorker(o: WorkerOptions, signal: AbortSignal):
Promise<void> {
  const sleep = o.sleep ?? ((ms) => new Promise((f) => setTimeout(f, ms)));
  const running: Running = new Map();
  while (!signal.aborted) {
    const n = await fill(o, running).catch(() => 0);
    if (n === 0 || running.size >= o.slots) {
      await Promise.race([...running.keys(), sleep(o.idleMs ?? 2000)]);
    }
  }
  await Promise.all(running.keys());
}

/** A claim takes back lapsed leases, so this worker first renews those
 * of the units it is still running: none of them runs twice. */
async function renew(o: WorkerOptions, running: Running) {
  const s = o.settings ?? QUEUE_DEFAULTS;
  for (const r of running.values()) {
    if (o.now() - r.renewed < s.leaseMs / 3) continue;
    await heartbeat(o.db, o.now, r.u, s);
    r.renewed = o.now();
  }
}

/** Claims for the free slots and starts what it got. */
async function fill(o: WorkerOptions, running: Running): Promise<number> {
  await renew(o, running);
  const units = await claimed(o, o.slots - running.size);
  for (const u of units) {
    const one: Promise<void> = runUnit(o, u)
      .catch((e) => console.error(`[queue] unit ${u.id} (${u.kind}): ${
        e instanceof Error ? e.message : String(e)}`))
      .finally(() => running.delete(one));
    running.set(one, { u, renewed: o.now() });
  }
  return units.length;
}

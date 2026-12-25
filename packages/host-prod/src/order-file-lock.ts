// One holder of a client's order file at a time: the order's steps, the
// payment put on it and every other write. A step may block the process
// and stop the lock's heartbeat, so it outlives the longest step.
import { tryOrderLock, withOrderLock }
  from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgRecords } from "./kv";

const key = (client: string) => `order-file:${client}`;
const HELD = { ttlMs: 15 * 60_000 };
const records = (db: SqlRunner) =>
  pgRecords(db, () => new Date().toISOString());

/** Runs `fn` once the file is free. Not to be taken twice over. */
export const underOrderFile = <T>(db: SqlRunner, client: string,
  fn: () => T | Promise<T>): Promise<T> =>
  withOrderLock(records(db), key(client), async () => fn(), HELD);

/** Runs `fn` only if the file is free now; null when it is not. */
export const ifOrderFileFree = <T>(db: SqlRunner, client: string,
  fn: () => Promise<T>) =>
  tryOrderLock(records(db), key(client), fn, HELD);

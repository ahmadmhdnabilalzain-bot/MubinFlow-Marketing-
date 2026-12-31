// The service's own records, as the operator's console reads them: one
// small JSON value under a collection and a key. A plain interface, so
// that the application's store can stand in for the files. Each record
// has one writer at a time (its holder's lease), so no version is kept.
import { seatedWrite } from "@payroll/contract";
import { marketingPointedRecords } from "@payroll/marketing/marketing";
import {
  mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync,
  rmSync, statSync,
} from "node:fs";
import path from "node:path";

/** What the service keeps: heartbeats, job state, first-seen times. */
export interface ServiceRecords {
  get<T>(collection: string, key: string): Promise<T | undefined>;
  put(collection: string, key: string, value: unknown): Promise<void>;
  /** Every record of a collection, in key order; with a prefix, only
   * the keys that begin with it. */
  list<T>(collection: string, prefix?: string):
  Promise<{ key: string; value: T }[]>;
  /** Reads, changes and writes one record as one step, whatever else
   * writes it meanwhile. `fn` must be quick and may run again;
   * undefined leaves the record as it is. Returns what is kept. */
  change?<T>(collection: string, key: string,
    fn: (held: T | undefined) => T | undefined): Promise<T | undefined>;
}

// one-to-one: "_" is escaped first, so "a/b_2Fc" and "a_2Fb/c" differ
const safe = (s: string) => encodeURIComponent(s).replace(/_/g, "_5F")
  .replace(/%/g, "_");

/** Records in memory, for tests and for one process. */
export function memoryRecords(): ServiceRecords {
  const all = new Map<string, Map<string, string>>();
  const of = (c: string) => all.get(c) ?? all.set(c, new Map()).get(c)!;
  return {
    get: async <T>(c: string, k: string) => {
      const v = of(c).get(k);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => { of(c).set(k, JSON.stringify(v)); },
    change: async <T>(c: string, k: string,
      fn: (held: T | undefined) => T | undefined) => {
      const v = of(c).get(k);
      const held = v === undefined ? undefined : JSON.parse(v) as T;
      const next = fn(held);
      if (next !== undefined) of(c).set(k, JSON.stringify(next));
      return next ?? held;
    },
    list: async <T>(c: string, prefix = "") => [...of(c)].filter(([k]) =>
      k.startsWith(prefix)).sort(([a], [b]) => a < b ? -1 : 1).map(
      ([key, v]) => ({ key, value: JSON.parse(v) as T })),
  };
}

// a writer that died holding a lock is passed over after this long
const STALE = 30_000;

/** Takes a lock file, waiting for the process that holds it. */
async function locked(lock: string): Promise<void> {
  for (;;) {
    try {
      writeFileSync(lock, "", { flag: "wx" });
      return;
    } catch (e) {
      if ((e as { code?: string }).code !== "EEXIST") throw e;
      try {
        if (Date.now() - statSync(lock).mtimeMs > STALE) {
          rmSync(lock, { force: true });
        }
      } catch { /* freed meanwhile */ }
      await new Promise((r) => setTimeout(r, 5));
    }
  }
}

/** The one place a client's profile is kept (4zq), for every service
 * and for the client's own page: the service folder when the host names
 * one, else the host's database. */
export const profileStore = (env: Readonly<Record<string,
  string | undefined>>, database: () => ServiceRecords): ServiceRecords => {
  const f = env["MARKETING_SERVICE_FOLDER"] ?? env["MARKETING_RUN_FOLDER"];
  return f ? fileRecords(path.join(f, "service")) : database();
};

/** Records as files under a folder, each written whole then renamed, so
 * a process killed mid-write leaves the old record, never half of one. */
export function fileRecords(folder: string): ServiceRecords {
  const file = (c: string, k: string) =>
    path.join(folder, safe(c), `${safe(k)}.json`);
  const records: ServiceRecords = {
    change: async <T>(c: string, k: string,
      fn: (held: T | undefined) => T | undefined) => {
      const lock = `${file(c, k)}.lock`;
      mkdirSync(path.dirname(lock), { recursive: true });
      await locked(lock);
      try {
        const held = await records.get<T>(c, k);
        const next = fn(held);
        if (next !== undefined) await records.put(c, k, next);
        return next ?? held;
      } finally { rmSync(lock, { force: true }); }
    },
    get: async <T>(c: string, k: string) => {
      try {
        return (JSON.parse(readFileSync(file(c, k), "utf8")) as {
          value: T }).value;
      } catch { return undefined; }
    },
    put: async (c, k, v) => {
      // the store is the last door: a team row is checked whoever wrote it
      const row = await seatedWrite(c, k, v, async () => records.get(c, k));
      const to = file(c, k);
      mkdirSync(path.dirname(to), { recursive: true });
      const tmp = `${to}.${process.pid}.${Date.now()}.tmp`;
      writeFileSync(tmp, JSON.stringify({ key: k, value: row }));
      renameSync(tmp, to);
    },
    list: async <T>(c: string, prefix = "") => {
      let names: string[] = [];
      try { names = readdirSync(path.join(folder, safe(c))); } catch (e) {
        // not there yet is empty; a folder that cannot be read is not
        if ((e as { code?: string }).code === "ENOENT") return [];
        throw e;
      }
      const out: { key: string; value: T }[] = [];
      for (const n of names.filter((x) => x.endsWith(".json")).sort()) {
        try {
          const row = JSON.parse(readFileSync(path.join(folder, safe(c),
            n), "utf8")) as { key: string; value: T };
          if (row.key.startsWith(prefix)) out.push(row);
        } catch { /* a record being replaced: next time */ }
      }
      return out;
    },
  };
  // a talk kept in a record is held to the points like one of the store
  return marketingPointedRecords(records);
}

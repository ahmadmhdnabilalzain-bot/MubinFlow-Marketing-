// The service's own records, as the operator's console reads them: one
// small JSON value under a collection and a key. A plain interface, so
// that the application's store can stand in for the files. Each record
// has one writer at a time (its holder's lease), so no version is kept.
import {
  mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync,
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
    list: async <T>(c: string, prefix = "") => [...of(c)].filter(([k]) =>
      k.startsWith(prefix)).sort(([a], [b]) => a < b ? -1 : 1).map(
      ([key, v]) => ({ key, value: JSON.parse(v) as T })),
  };
}

/** Records as files under a folder, each written whole then renamed, so
 * a process killed mid-write leaves the old record, never half of one. */
export function fileRecords(folder: string): ServiceRecords {
  const file = (c: string, k: string) =>
    path.join(folder, safe(c), `${safe(k)}.json`);
  return {
    get: async <T>(c: string, k: string) => {
      try {
        return (JSON.parse(readFileSync(file(c, k), "utf8")) as {
          value: T }).value;
      } catch { return undefined; }
    },
    put: async (c, k, v) => {
      const to = file(c, k);
      mkdirSync(path.dirname(to), { recursive: true });
      const tmp = `${to}.${process.pid}.${Date.now()}.tmp`;
      writeFileSync(tmp, JSON.stringify({ key: k, value: v }));
      renameSync(tmp, to);
    },
    list: async <T>(c: string, prefix = "") => {
      let names: string[] = [];
      try { names = readdirSync(path.join(folder, safe(c))); } catch {
        return [];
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
}

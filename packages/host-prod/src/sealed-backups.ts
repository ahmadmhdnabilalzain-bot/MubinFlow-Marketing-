// The copies of what a publish wrote over, sealed as a client's host
// access is (./secrets). Kept, by the lead's decision: the copy that
// undoes the live publish and the one before it; older ones are deleted
// 30 days after a later publish went live. `forgetClient` deletes all
// of a client's, but the product has no path that deletes a client's
// data, so nothing calls it yet: whoever builds that path must.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { Backup } from "@payroll/marketing-site-deploy";
import { pgKeyValue } from "./kv";
import { masterKey, sealing } from "./secrets";

export const KEEP_AFTER_MS = 30 * 86_400_000;

export type BackupKeys = {
  get(key: string): Promise<string | undefined>;
  put(key: string, value: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
  drop(key: string): Promise<void>;
};
type Row = { iv: string; tag: string; data: string };
/** When a later publish went live without needing a copy: kept apart,
 * so that the sweep never opens the copies themselves. */
const RETIRED = "retired/";

const toJson = (b: Backup) => JSON.stringify({ ...b, files: b.files.map(
  (f) => ({ path: f.path,
    bytes: Buffer.from(f.bytes).toString("base64") })) });
const fromJson = (s: string): Backup => {
  const b = JSON.parse(s) as Omit<Backup, "files">
    & { files: { path: string; bytes: string }[] };
  return { ...b, files: b.files.map((f) => ({ path: f.path,
    bytes: new Uint8Array(Buffer.from(f.bytes, "base64")) })) };
};

export function sealedBackups(kv: BackupKeys, master: Buffer,
  now: () => string) {
  const sealed = sealing(master);
  const read = async (id: string): Promise<Row | undefined> => {
    const v = await kv.get(id);
    return v ? JSON.parse(v) as Row : undefined;
  };
  return {
    /** The store of one job, as the launch takes it. */
    for: (job: string) => ({
      async put(client: string, key: string, b: Backup) {
        const id = `${client}/${job}/${key}`;
        await kv.put(id, JSON.stringify(sealed.seal(client, toJson(b))));
        // put again, it is wanted again: an older retiring is dropped
        await kv.drop(`${RETIRED}${id}`);
      },
      async get(client: string, key: string) {
        const row = await read(`${client}/${job}/${key}`);
        return row && fromJson(sealed.open(client, row));
      },
      /** After a publish went live: all but `keep` start their 30 days. */
      async retire(client: string, keep: (string | undefined)[]) {
        for (const id of await kv.keys(`${client}/${job}/`)) {
          const mark = `${RETIRED}${id}`;
          if (keep.includes(id.slice(id.lastIndexOf("/") + 1))) {
            await kv.drop(mark);
          } else if (!await kv.get(mark)) await kv.put(mark, now());
        }
      },
    }),
    /** Every mark is tried; those that failed are named at the end. */
    async sweep(): Promise<number> {
      let gone = 0;
      const bad: string[] = [];
      for (const mark of await kv.keys(RETIRED)) {
        try {
          const age = Date.parse(now())
            - Date.parse((await kv.get(mark)) ?? "");
          if (Number.isNaN(age)) bad.push(`${mark}: no date`);
          if (!(age >= KEEP_AFTER_MS)) continue;
          await kv.drop(mark.slice(RETIRED.length));
          await kv.drop(mark);
          gone++;
        } catch (e) { bad.push(`${mark}: ${(e as Error).message}`); }
      }
      if (bad.length) throw new Error(bad.join("; "));
      return gone;
    },
    async forgetClient(client: string) {
      for (const at of [`${client}/`, `${RETIRED}${client}/`]) {
        for (const id of await kv.keys(at)) await kv.drop(id);
      }
    },
  };
}

/** The host's own, in its database; null while it has no master key. */
export function hostBackupStore(h: { db: SqlRunner;
  time: { iso(): string } },
env: Record<string, string | undefined>, keyEnv: string) {
  const master = masterKey(env[keyEnv]);
  if (!master) return null;
  const area = "host-backup-copy";
  return sealedBackups({ ...pgKeyValue(h.db, area, h.time.iso),
    drop: async (key) => {
      await h.db.query("delete from host_kv where area = $1 and key = $2",
        [area, key]);
    } }, master, h.time.iso);
}

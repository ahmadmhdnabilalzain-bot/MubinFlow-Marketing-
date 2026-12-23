// The copies of what a publish wrote over, sealed as a client's host
// access is (./secrets). Kept, by the lead's decision: the copy that
// undoes the live publish and the one before it; older ones are deleted
// 30 days after a later publish went live, and all of them when a
// client's data is deleted (`forgetClient`).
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
type Row = { iv: string; tag: string; data: string;
  /** Set once a later publish went live without needing this one. */
  retired?: string };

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
        await kv.put(`${client}/${job}/${key}`,
          JSON.stringify(sealed.seal(client, toJson(b))));
      },
      async get(client: string, key: string) {
        const row = await read(`${client}/${job}/${key}`);
        return row && fromJson(sealed.open(client, row));
      },
      /** After a publish went live: all but `keep` start their 30 days. */
      async retire(client: string, keep: (string | undefined)[]) {
        for (const id of await kv.keys(`${client}/${job}/`)) {
          const row = await read(id);
          if (!row) continue;
          const wanted = keep.includes(id.slice(id.lastIndexOf("/") + 1));
          if (wanted === !row.retired) continue;
          const { retired: _, ...rest } = row;
          await kv.put(id, JSON.stringify(wanted ? rest
            : { ...rest, retired: now() }));
        }
      },
    }),
    async sweep(): Promise<number> {
      let gone = 0;
      for (const id of await kv.keys("")) {
        const at = (await read(id))?.retired;
        if (at && Date.parse(now()) - Date.parse(at) >= KEEP_AFTER_MS) {
          await kv.drop(id);
          gone++;
        }
      }
      return gone;
    },
    async forgetClient(client: string) {
      for (const id of await kv.keys(`${client}/`)) await kv.drop(id);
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

// Backup before any write (step 5): files read, hashed, kept off the
// host, with a restore rehearsed once on staging and its time
// recorded. The live restore point is retaken under an hour before
// release. A host that keeps every release (Vercel, Netlify,
// Cloudflare) rolls back by a platform call; that is said, not hidden.
import { createHash } from "node:crypto";
import { ok, type Answer } from "./answer";
import type { Backup } from "./adapter";
import { type DeployOptions, type HostRef, withHost } from "./credential";

export type BackupRecord = {
  takenAt: string; hash: string; fileCount: number; limits: string[];
  liveRef?: string;
  rehearsal: { state: "done"; ms: number } | { state: "platform-rollback" };
};
/** The bytes stay in the host's sealed store; only the record goes on. */
export type BackupStore = {
  put(client: string, takenAt: string, b: Backup): Promise<void>;
};
/** A store a restore can be made from after any stop. */
export type KeptBackups = BackupStore & {
  get(client: string, takenAt: string): Promise<Backup | undefined>;
};
export type Clock = { now(): number };

export const FRESH_MS = 60 * 60 * 1000;

export function hashFiles(b: Backup): string {
  const h = createHash("sha256");
  for (const f of [...b.files].sort((x, y) => x.path < y.path ? -1 : 1)) {
    h.update(f.path).update("\0").update(f.bytes).update("\0");
  }
  return h.digest("hex");
}

/** What the host held, as far as two copies can be told apart. */
const stateOf = (b: Backup) => JSON.stringify([hashFiles(b), b.liveRef,
  b.uncopied, b.absent, b.stamps]);

/** Takes the backup, stores it, and rehearses the restore on staging. */
export async function backUp(
  o: DeployOptions, h: HostRef, store: BackupStore, clock: Clock,
  paths?: string[],
  /** A copy already stored and rehearsed: kept while nothing changed. */
  known?: Backup,
): Promise<Answer<{ record: BackupRecord; backup: Backup }>> {
  return withHost(o, h, async (a) => {
    const takenAt = new Date(clock.now()).toISOString();
    const backup = await a.backup(paths);
    const same = known !== undefined && stateOf(known) === stateOf(backup);
    if (!same) await store.put(h.client, takenAt, backup);
    const base = { takenAt, hash: hashFiles(backup),
      fileCount: backup.files.length, limits: backup.limits,
      ...(backup.liveRef ? { liveRef: backup.liveRef } : {}) };
    if (same) return { backup: known, record: { ...base,
      rehearsal: { state: backup.files.length ? "done" as const
        : "platform-rollback" as const, ms: 0 } } };
    if (!backup.files.length) {
      return { backup, record: { ...base,
        rehearsal: { state: "platform-rollback" as const } } };
    }
    const t0 = clock.now();
    const d = await a.deploy(backup.files, "staging");
    await a.rollback({ deployed: d, backup });
    return { backup, record: { ...base,
      rehearsal: { state: "done" as const, ms: clock.now() - t0 } } };
  });
}

/** True when the restore point is under an hour old at `at`. */
export function isFresh(r: BackupRecord, at: number): boolean {
  return at - Date.parse(r.takenAt) <= FRESH_MS && at >= Date.parse(r.takenAt);
}

export const noop = () => ok({});

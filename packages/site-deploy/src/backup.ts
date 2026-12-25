// The copy taken before a publish (step 5): files read, hashed, kept
// off the host. On a host of files it is a service to the client: the
// way back does not depend on it (./switch). A host that keeps every
// release (Vercel, Netlify, Cloudflare) rolls back by a platform call.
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

/** Takes the copy and stores it. Nothing is written to the host. */
export async function backUp(
  o: DeployOptions, h: HostRef, store: BackupStore, clock: Clock,
  paths?: string[],
): Promise<Answer<{ record: BackupRecord; backup: Backup }>> {
  return withHost(o, h, async (a) => {
    const takenAt = new Date(clock.now()).toISOString();
    const backup = await a.backup(paths);
    await store.put(h.client, takenAt, backup);
    return { backup, record: { takenAt, hash: hashFiles(backup),
      fileCount: backup.files.length, limits: backup.limits,
      ...(backup.liveRef ? { liveRef: backup.liveRef } : {}),
      rehearsal: { state: "platform-rollback" as const } } };
  });
}

/** True when the restore point is under an hour old at `at`. */
export function isFresh(r: BackupRecord, at: number): boolean {
  return at - Date.parse(r.takenAt) <= FRESH_MS && at >= Date.parse(r.takenAt);
}

export const noop = () => ok({});

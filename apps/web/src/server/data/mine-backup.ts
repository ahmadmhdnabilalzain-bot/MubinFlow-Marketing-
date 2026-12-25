// "Publishing waits for your backup" on the client's job page: the
// seat's own client only. The owner or a member reads; only the owner
// confirms, since the backup is made in their own control panel.
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

type Mod = typeof import("../host-backup-node");
const mod = () => loadServer<Mod>("host-backup-node.ts");

export type BackupCard = { files: string[] | null; confirmed: boolean;
  canConfirm: boolean; seen: string };

export async function backupCard(seat: Seat, client: string, job: string):
  Promise<Result<BackupCard | null>> {
  // no orders folder: no order can be waiting
  if (!process.env["MARKETING_ORDERS_DIR"]) return yes(null);
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  try {
    const w = await (await mod()).backupWait(s.value.ports.store, client,
      job);
    return yes(w ? { ...w, canConfirm:
      (await seatFor(seat, client, ["client-owner"])).ok } : null);
  } catch {
    // a fault here never takes the client's job page down
    return yes(null);
  }
}

/** Why the launch waits, as its code; null when nothing does. */
export async function launchWaits(seat: Seat, client: string,
  job: string): Promise<string | null> {
  if (!process.env["MARKETING_ORDERS_DIR"]) return null;
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  return s.ok ? (await mod()).launchCode(client, job) : null;
}

export async function launchPaused(seat: Seat, client: string,
  job: string): Promise<boolean> {
  if (!process.env["MARKETING_ORDERS_DIR"]) return false;
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  return s.ok ? (await mod()).launchPaused(client, job) : false;
}

export async function launchCopy(seat: Seat, client: string,
  job: string): Promise<"part" | "none" | null> {
  if (!process.env["MARKETING_ORDERS_DIR"]) return null;
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  return s.ok ? (await mod()).launchCopy(client, job) : null;
}

export async function confirmOwnBackup(seat: Seat, client: string,
  job: string, seen: string, now = Date.now()) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return { ok: false as const, code: s.code };
  return (await mod()).confirmBackup({ store: s.value.ports.store,
    records: s.value.records ?? null },
  { client, job, seen, by: seat.signer.userId, now });
}

// "Publishing waits for your backup" on the client's job page: the
// seat's own client only. The owner or a member reads; only the owner
// confirms, since the backup is made in their own control panel.
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

type Mod = typeof import("../host-backup");
const mod = () => loadServer<Mod>("host-backup.ts");

export type BackupCard = { files: string[] | null; confirmed: boolean;
  canConfirm: boolean };

export async function backupCard(seat: Seat, client: string, job: string):
  Promise<Result<BackupCard | null>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const w = await (await mod()).backupWait(s.value.ports.store, client,
    job);
  return yes(w ? { ...w, canConfirm:
    (await seatFor(seat, client, ["client-owner"])).ok } : null);
}

export async function confirmOwnBackup(seat: Seat, client: string,
  job: string, now = Date.now()) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return { ok: false as const, code: s.code };
  return (await mod()).confirmBackup({ store: s.value.ports.store,
    records: s.value.records ?? null },
  { client, job, by: seat.signer.userId, now });
}

"use server";
// The owner confirms their host's backup. The answer goes back to the
// job page as a code.
import { redirect } from "next/navigation";
import { confirmOwnBackup } from "../../../../server/data/mine-backup";
import { requireClientPerson } from "../../../../server/seat";

export async function confirmBackupAct(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const to = `/client/job/${encodeURIComponent(job)}`;
  if (f.get("made") !== "on") redirect(`${to}?hb=untick#host-backup`);
  const r = await confirmOwnBackup(seat, seat.client, job,
    String(f.get("seen") ?? ""));
  redirect(`${to}?hb=${r.ok ? "ok" : encodeURIComponent(r.code)}`
    + "#host-backup");
}

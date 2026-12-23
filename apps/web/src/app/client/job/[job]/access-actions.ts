"use server";
// The client gives or removes their host access. The answer goes back
// to the page as a code only: the token is in no address and no message.
import { redirect } from "next/navigation";
import {
  giveAccess, removeAccess, type AccessDone,
} from "../../../../server/data/mine-launch";
import { noteTyped } from "../../../../server/job-typed";
import { requireClientPerson } from "../../../../server/seat";

function back(job: string, r: AccessDone, done: string): never {
  const u = new URLSearchParams(r.ok ? { la: done } : { la: r.code,
    ...("rights" in r && r.rights ? { rights: r.rights.join(",") } : {}) });
  redirect(`/client/job/${encodeURIComponent(job)}?${u}#host-access`);
}

export async function giveHostAccess(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const r = await giveAccess(seat, seat.client, job, {
    accountId: String(f.get("accountId") ?? ""),
    token: String(f.get("token") ?? "") });
  await noteTyped(seat, job, f, !r.ok);
  back(job, r, "saved");
}

export async function removeHostAccess(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  back(job, await removeAccess(seat, seat.client, job), "removed");
}

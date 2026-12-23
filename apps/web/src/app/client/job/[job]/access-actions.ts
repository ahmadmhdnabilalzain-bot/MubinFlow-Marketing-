"use server";
// The client gives or removes their host access. The answer goes back
// to the page as a code only: the token is in no address and no message.
import { redirect } from "next/navigation";
import {
  giveAccess, removeAccess, type AccessDone,
} from "../../../../server/data/mine-launch";
import { noteTyped } from "../../../../server/job-typed";
import { requireClientPerson } from "../../../../server/seat";

const FIELDS = ["host", "cpanelUser", "docroot", "siteId", "teamId",
  "projectName"] as const;

function back(job: string, r: AccessDone, done: string,
  on?: string): never {
  const u = new URLSearchParams(r.ok ? { la: done } : { la: r.code,
    ...(on ? { on } : {}),
    ...("rights" in r && r.rights ? { rights: r.rights.join(",") } : {}) });
  redirect(`/client/job/${encodeURIComponent(job)}?${u}#host-access`);
}

export async function giveHostAccess(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  const hostType = String(f.get("hostType") ?? "cloudflare");
  const r = await giveAccess(seat, seat.client, job, {
    hostType, token: String(f.get("token") ?? ""),
    accountId: String(f.get("accountId") ?? ""),
    facts: Object.fromEntries(FIELDS.map((k) =>
      [k, String(f.get(`h_${k}`) ?? "")])),
    owns: f.get("owns") === "on" });
  await noteTyped(seat, job, f, !r.ok);
  back(job, r, "saved", hostType);
}

export async function removeHostAccess(f: FormData) {
  const seat = await requireClientPerson();
  const job = String(f.get("job") ?? "");
  back(job, await removeAccess(seat, seat.client, job), "removed");
}

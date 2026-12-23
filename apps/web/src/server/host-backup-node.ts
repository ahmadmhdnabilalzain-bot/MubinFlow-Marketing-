// The client's confirmation that their own host's backup is made, on
// the host. It reads why publishing waits from the job's own order
// file, keeps the confirmation in the store the publish gate reads, and
// puts the site on the team's queue. Loaded by file address (load.ts).
import fs from "node:fs";
import path from "node:path";
import {
  confirmHostBackup, hostBackups, hostKey, type HostType,
} from "@payroll/marketing-site-deploy";
import type { MarketingStore } from "@payroll/marketing/marketing";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";

type Env = Record<string, string | undefined>;
type Order = { client?: string; orderId?: string; jobNumber?: string;
  hosting?: { host?: string }; hostAccess?: { ref?: string };
  siteLaunch?: { live?: { at?: string };
    problem?: { code?: string; message?: string;
    files?: string[]; hostKey?: string } } };

const REFUSAL = new RegExp("(\\d+) files on the host would be "
  + "overwritten and cannot be copied \\((.*)\\)\\. Make ");

/** The files a refusal of the publish gate names, only when it names
 * every one of them: a part list is nothing to confirm. */
export function filesNamed(message: string): string[] | null {
  const m = REFUSAL.exec(message);
  const names = m?.[2]?.split(", ") ?? [];
  return m && names.length === Number(m[1]) ? names : null;
}

function orderOf(env: Env, client: string, job: string): Order | null {
  const dir = env["MARKETING_ORDERS_DIR"];
  if (!dir) return null;
  try {
    const o = JSON.parse(fs.readFileSync(path.resolve(dir, client,
      "order.json"), "utf8")) as Order;
    return o.jobNumber === job ? o : null;
  } catch { return null; }
}

export type BackupWait = {
  /** Null when the order does not yet list every file. */
  files: string[] | null; confirmed: boolean };
type Waiting = BackupWait & { order: string; type: HostType;
  address: string; ref: string };

async function waiting(store: MarketingStore, env: Env, client: string,
  job: string): Promise<Waiting | null> {
  const o = orderOf(env, client, job);
  const p = o?.siteLaunch?.problem;
  if (!o || p?.code !== "host-backup-needed") return null;
  const ref = o.hostAccess?.ref ?? "";
  const key = p.hostKey ?? `${o.hosting?.host}:${ref}`;
  const at = key.indexOf(":");
  const type = key.slice(0, at) as HostType;
  const address = key.slice(at + 1);
  if (!address) return null;
  const files = p.files?.length ? p.files
    : filesNamed(p.message ?? "");
  const kept = await hostBackups(store, { client, ref, type,
    facts: { host: address } });
  // as the publish gate reads them: one given before our last publish
  // was for older files
  const since = o.siteLaunch?.live?.at;
  const covered = new Set(kept.filter((c) => !since || c.at > since)
    .flatMap((c) => c.files));
  return { order: o.orderId ?? job, type, address, ref, files,
    confirmed: files !== null && files.every((f) => covered.has(f)) };
}

/** Why publishing waits, or null when it does not wait for this. */
export async function backupWait(store: MarketingStore, client: string,
  job: string, env: Env = process.env): Promise<BackupWait | null> {
  const w = await waiting(store, env, client, job);
  return w ? { files: w.files, confirmed: w.confirmed } : null;
}

export type Confirmed = { ok: true } | { ok: false;
  code: "nothing-waiting" | "unknown" | "failed" };

export async function confirmBackup(d: { store: MarketingStore;
  records: ServiceRecords | null; env?: Env }, i: { client: string;
  job: string; by: string; now: number }): Promise<Confirmed> {
  const w = await waiting(d.store, d.env ?? process.env, i.client,
    i.job);
  if (!w) return { ok: false, code: "nothing-waiting" };
  if (!w.files) return { ok: false, code: "unknown" };
  if (w.confirmed) return { ok: true };
  const host = { client: i.client, ref: w.ref, type: w.type,
    facts: { host: w.address } };
  const r = await confirmHostBackup(d.store, { host, files: w.files,
    now: i.now, by: { kind: "client", id: i.by.slice(0, 80) } });
  if (!r.ok) return { ok: false, code: "failed" };
  await (d.records ?? serviceRecords())?.put("senior-queue",
    `${i.client}/${w.order}/host-backup`, { client: i.client,
      order: w.order, seat: "account-manager",
      kind: "host-backup-confirmed", status: "open",
      at: new Date(i.now).toISOString(), reasons: [`${w.files.length} `
        + `files confirmed on ${hostKey(host).split(":")[0]}; the launch `
        + "goes on by itself"] });
  return { ok: true };
}

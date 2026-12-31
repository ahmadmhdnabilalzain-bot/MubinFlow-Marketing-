// The client's confirmation that their own host's backup is made, on
// the host. It reads why publishing waits from the job's own order
// file, keeps the confirmation in the store the publish gate reads, and
// puts the site on the team's queue. Loaded by file address (load.ts).
import { TEAM_QUEUE } from "@payroll/contract";
import { openTeamRow } from "@payroll/contract";
import { createHash } from "node:crypto";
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
  siteLaunch?: { release?: { stopped?: boolean };
    problem?: { code?: string; files?: string[];
    hostKey?: string; attempt?: string;
    stamps?: Record<string, string> };
    copy?: { taken?: boolean; limits?: string[] } } };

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
  files: string[] | null; confirmed: boolean;
  /** Stands for exactly what the page shows; posted back with it. */
  seen: string };
type Waiting = BackupWait & { order: string; type: HostType;
  address: string; attempt?: string | undefined;
  stamps?: Record<string, string> | undefined };

const seenOf = (p: object) => createHash("sha256")
  .update(JSON.stringify(p)).digest("hex").slice(0, 32);

async function waiting(store: MarketingStore, env: Env, client: string,
  job: string): Promise<Waiting | null> {
  const o = orderOf(env, client, job);
  const p = o?.siteLaunch?.problem;
  if (!o || p?.code !== "host-backup-needed") return null;
  // the key the publish gate itself reads: no other stands in for it
  const at = p.hostKey?.indexOf(":") ?? -1;
  const type = (p.hostKey?.slice(0, at) ?? "") as HostType;
  const address = at < 0 ? "" : p.hostKey!.slice(at + 1);
  const files = address && p.files?.length ? [...p.files].sort() : null;
  const kept = address ? await hostBackups(store, { client, ref: "",
    type, facts: { host: address } }) : [];
  const mine = kept.filter((c) => c.attempt === p.attempt);
  const covered = (f: string) => mine.some((c) => c.files.includes(f)
    && (!p.stamps?.[f] || c.stamps?.[f] === p.stamps[f]));
  return { order: o.orderId ?? job, type, address, files,
    attempt: p.attempt, stamps: p.stamps,
    seen: seenOf({ files, key: p.hostKey, attempt: p.attempt,
      stamps: files?.map((f) => p.stamps?.[f] ?? "") }),
    confirmed: files !== null && files.every(covered) };
}

/** Why publishing waits, or null when it does not wait for this. */
export async function backupWait(store: MarketingStore, client: string,
  job: string, env: Env = process.env): Promise<BackupWait | null> {
  const w = await waiting(store, env, client, job);
  return w ? { files: w.files, confirmed: w.confirmed, seen: w.seen }
    : null;
}

/** The launch's own word for why it waits, for the client's page. */
export function launchCode(client: string, job: string,
  env: Env = process.env): string | null {
  return orderOf(env, client, job)?.siteLaunch?.problem?.code ?? null;
}

/** Whether a way back left their own new releases waiting on a promote. */
export function launchPaused(client: string, job: string,
  env: Env = process.env): boolean {
  return orderOf(env, client, job)?.siteLaunch?.release?.stopped === true;
}

/** What the client is told of the copy of their old site: nothing when
 * it is whole. */
export function launchCopy(client: string, job: string,
  env: Env = process.env): "part" | "none" | null {
  const c = orderOf(env, client, job)?.siteLaunch?.copy;
  if (!c) return null;
  if (!c.taken) return "none";
  return c.limits?.some((l) => /cannot be copied/.test(l)) ? "part" : null;
}

export type Confirmed = { ok: true } | { ok: false;
  code: "nothing-waiting" | "unknown" | "changed" | "failed" };

export async function confirmBackup(d: { store: MarketingStore;
  records: ServiceRecords | null; env?: Env }, i: { client: string;
  job: string; by: string; now: number; seen: string }):
  Promise<Confirmed> {
  const w = await waiting(d.store, d.env ?? process.env, i.client,
    i.job);
  if (!w) return { ok: false, code: "nothing-waiting" };
  if (!w.files) return { ok: false, code: "unknown" };
  // the client confirms the list in front of them, not a newer one
  if (i.seen !== w.seen) return { ok: false, code: "changed" };
  const records = d.records ?? serviceRecords();
  if (!records) return { ok: false, code: "failed" };
  const host = { client: i.client, ref: "", type: w.type,
    facts: { host: w.address } };
  if (!w.confirmed) {
    const r = await confirmHostBackup(d.store, { host, files: w.files,
      now: i.now, by: { kind: "client", id: i.by.slice(0, 80) },
      attempt: w.attempt, stamps: w.stamps });
    if (!r.ok) return { ok: false, code: "failed" };
  }
  await fileConfirmed(records, i, w, hostKey(host).split(":")[0]!);
  return { ok: true };
}

/** Told on the queue, once; filed again if an earlier write was lost. */
async function fileConfirmed(records: ServiceRecords,
  i: { client: string; now: number }, w: Waiting, type: string) {
  const key = `${i.client}/${w.order}/host-backup`;
  const had = await records.get<{ attempt?: string }>(TEAM_QUEUE, key);
  if (had && had.attempt === w.seen) return;
  await openTeamRow(records, key, { client: i.client,
    order: w.order, seat: "account-manager", attempt: w.seen,
    kind: "host-backup-confirmed", status: "open",
    at: new Date(i.now).toISOString(), reasons: [`${w.files!.length} `
      + `files confirmed on ${type}; the launch goes on by itself`] });
}

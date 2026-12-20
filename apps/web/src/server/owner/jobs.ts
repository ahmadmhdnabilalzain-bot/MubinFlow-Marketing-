// Scheduled reports are queued jobs and nothing more: a record of
// what to make, for whom and how often, kept in a file beside the
// run's records. No sender exists here; a later worker may read the
// queue. (Nothing is sent, LEDGER 4ra.)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { isSubject, type Filters, type Format, type Lang, type Subject }
  from "../../owner/model";

export const CADENCES = ["daily", "weekly", "monthly"] as const;
export type Cadence = (typeof CADENCES)[number];
export type ReportJob = {
  id: string; subject: Subject; filters: Filters; lang: Lang;
  format: Exclude<Format, "screen">; cadence: Cadence;
  /** Where it would go: the owner's own address, from the session. */
  to: string; state: "queued"; createdAt: string;
};

const file = (env = process.env) => env.MARKETING_OWNER_JOBS
  ?? path.join(env.MARKETING_RUN_FOLDER ?? tmpdir(),
    "owner-report-jobs.json");

export function readJobs(env = process.env): ReportJob[] {
  try {
    const j = JSON.parse(readFileSync(file(env), "utf8")) as ReportJob[];
    return j.filter((x) => isSubject(x.subject));
  } catch { return []; }
}

export function queueJob(job: Omit<ReportJob, "id" | "state" | "createdAt">,
  env = process.env): ReportJob {
  const made: ReportJob = { ...job, id: randomUUID(), state: "queued",
    createdAt: new Date().toISOString() };
  const p = file(env);
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify([...readJobs(env), made], null, 1));
  return made;
}

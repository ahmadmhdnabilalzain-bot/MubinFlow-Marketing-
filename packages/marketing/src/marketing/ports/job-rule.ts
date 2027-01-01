// The rule of the job folders (LEDGER 4ki), written once with no store
// in it: a record that belongs to a job names a job that exists, and
// a client whose folder is strict never writes one that names none.
// Both Stores read the client's folder and the job, then ask this.
import { MARKETING_JOB_COLLECTIONS } from "@payroll/contract";

/** Whether new records of a collection belong to a job. */
export function marketingJobNeeds(collection: unknown): boolean {
  return (MARKETING_JOB_COLLECTIONS as readonly unknown[])
    .includes(collection);
}

/** The job number a record names, if any. */
export function marketingJobNamed(record: unknown): string | undefined {
  const n = (record as { jobNumber?: unknown } | null)?.jobNumber;
  return typeof n === "string" ? n : undefined;
}

/** The kinds that are the client's and of no order: a matter raised by an
 * event, a request, what is learnt of the client, and what is watched or
 * kept for the client as a whole. */
export const MARKETING_CLIENT_WIDE: readonly string[] = [
  "escalation", "work-request", "learning-log", "trend-watch",
  "competitor-watch", "task-log", "access-checklist", "community-rules"];

/** "No order", said outright: a task of a client-wide kind or of the
 * account manager's support work, its run, and a client-wide document.
 * A task of any other kind that lost its job is refused. */
function clientWide(collection: unknown, record: unknown): boolean {
  const r = record as { noOrder?: boolean; agent?: string;
    artifact?: string; envelope?: { artifact?: string } };
  if (collection === "document") {
    return MARKETING_CLIENT_WIDE.includes(r.envelope?.artifact ?? "");
  }
  // the cost of such a run says its kind, and has no order to name
  if (collection === "cost-entry") {
    return MARKETING_CLIENT_WIDE.includes(r.artifact ?? "");
  }
  if (r.noOrder !== true) return false;
  return collection === "agent-run" || collection === "task"
    && (r.agent === "account-manager"
      || MARKETING_CLIENT_WIDE.includes(r.artifact ?? ""));
}

/** Why a write is refused, or null. `file` is the client's folder
 * record (null for a client from before folders); `job` is the stored
 * job the record names, null when none is stored. */
export function marketingJobRule(
  collection: unknown, record: unknown, file: unknown, job: unknown,
): string | null {
  if (!marketingJobNeeds(collection)) return null;
  const named = marketingJobNamed(record);
  if (named === undefined) {
    if (clientWide(collection, record)) return null;
    return (file as { strict?: boolean } | null)?.strict === true
      ? "a new record of this client names its job" : null;
  }
  return job === null || job === undefined
    ? "the job it names is not held for this client" : null;
}

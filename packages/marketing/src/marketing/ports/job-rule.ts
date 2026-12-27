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

/** Why a write is refused, or null. `file` is the client's folder
 * record (null for a client from before folders); `job` is the stored
 * job the record names, null when none is stored. */
export function marketingJobRule(
  collection: unknown, record: unknown, file: unknown, job: unknown,
): string | null {
  if (!marketingJobNeeds(collection)) return null;
  const named = marketingJobNamed(record);
  if (named === undefined) {
    // "no order", said outright, for the account manager's support work
    const r = record as { noOrder?: boolean; agent?: string };
    if ((collection === "task" || collection === "agent-run")
      && r.noOrder === true && r.agent === "account-manager") return null;
    return (file as { strict?: boolean } | null)?.strict === true
      ? "a new record of this client names its job" : null;
  }
  return job === null || job === undefined
    ? "the job it names is not held for this client" : null;
}

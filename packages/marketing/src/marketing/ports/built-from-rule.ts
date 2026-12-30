// A document cites in builtFrom only what is on file for its client and
// its order (the job), whoever writes it. It has no store in it: both
// Stores read the client's documents, then ask this.

import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";

type Ref = { artifact: string; version: number };
type Doc = { jobNumber?: string; envelope?: { artifact?: string;
  version?: number; builtFrom?: readonly Ref[] } };

const same = (a: Ref, b: Ref) =>
  a.artifact === b.artifact && a.version === b.version;

/** The references this write adds: all of a new document's, and those
 * a later version of the record did not hold before. */
export function marketingBuiltFromNew(collection: string, record: unknown,
  before?: unknown): Ref[] {
  if (collection !== "document") return [];
  const had = (before as Doc | undefined)?.envelope?.builtFrom ?? [];
  return ((record as Doc).envelope?.builtFrom ?? [])
    .filter((r) => !had.some((h) => same(h, r)));
}

/** What whoever was refused does next: the refusal is where it is told. */
const THEN = ": find the filed document with artifact_read and cite that "
  + "version; if none is filed, say it is missing and escalate. Never leave "
  + "a source out to get the write through";

type Job = { number?: string; order?: string; kind?: string;
  client?: string } | null | undefined;
type Order = { id: string; briefYes?: { hash: string } };
type Cited = { envelope?: { artifact?: string; version?: number;
  clientApproval?: { proof: string } }; jobNumber?: string };

/** The agency's own client: its internal jobs are no orders. */
const OWN = "operator-own";
const SOLD: readonly string[] = MARKETING_SIGNUP_SERVICES;

/** The yes on an order given as a file: the brief version said yes to. */
export type MarketingOrderYes = { version: number };

function fileYesRule(refs: readonly Ref[], yes: MarketingOrderYes | null) {
  const late = refs.find((r) => r.artifact === "client-brief"
    && (yes === null || r.version > yes.version));
  if (!late) return null;
  return `the document builds on client-brief v${late.version}, and ${yes
    ? `the client said yes to v${yes.version}, not to v${late.version}`
    : "no yes to its brief is on file"}: ask the client to confirm the `
    + "brief; never leave a source out to get the write through";
}

/** A paid order's documents cite the client-brief the client said yes
 * to: the brief's approval proof holds the hash of the order's yes. A
 * client's job for a sold service that carries no order can hold no yes,
 * and is refused; our own jobs and other kinds of job ask nothing. A
 * client with orders cites no brief without naming the order's job.
 * `file`: the store of an order given as a file answers from that
 * order's own yes instead (null when it holds none). */
export function marketingBriefYesRule(refs: readonly Ref[],
  held: readonly unknown[], job: Job,
  orders: readonly unknown[], file?: MarketingOrderYes | null):
  string | null {
  const brief = refs.find((r) => r.artifact === "client-brief");
  if (!brief) return null;
  if (file !== undefined) return fileYesRule(refs, file);
  if (!job) {
    return orders.length === 0 ? null : `the document builds on `
      + `client-brief v${brief.version} and names no job, so no order's `
      + `yes to it can be read${THEN}`;
  }
  if (job.order === undefined) {
    if (job.client === OWN || !SOLD.includes(job.kind ?? "")) return null;
    return `the document builds on client-brief v${brief.version}, and ${
      job.number} is a ${job.kind} job with no order, so no yes to its `
      + `brief is on file${THEN}`;
  }
  const yes = (orders as Order[]).find((o) => o.id === job.order)
    ?.briefYes?.hash;
  const wrong = refs.filter((r) => r.artifact === "client-brief"
    && !(held as Cited[]).some((d) => d.envelope?.artifact === r.artifact
      && d.envelope.version === r.version && yes !== undefined
      && d.envelope.clientApproval?.proof.includes(yes) === true
      && (d.jobNumber === undefined || d.jobNumber === job.number)));
  return wrong.length === 0 ? null : `the document builds on client-brief v${
    wrong[0]!.version}, which is not the brief the client said yes to for `
    + `this order${THEN}`;
}

/** Why the write is refused, or null. A document that names no job is
 * the client's own and stands for every order. */
export function marketingBuiltFromRule(refs: readonly Ref[],
  record: unknown, held: readonly unknown[]): string | null {
  const job = (record as Doc).jobNumber;
  const missing = refs.filter((r) => !(held as Doc[]).some((d) =>
    d.envelope?.artifact === r.artifact && d.envelope.version === r.version
    && (job === undefined || d.jobNumber === undefined
      || d.jobNumber === job)));
  return missing.length === 0 ? null : `the document builds on ${missing
    .map((r) => `${r.artifact} v${r.version}`).join(", ")}, which is not `
    + `on file for this client and order${THEN}`;
}

// Reads the records of the seat's own client's latest order for its
// timeline (LEDGER 4yn). It only reads and hands them to the mapping in
// lib/order-timeline.ts; nothing else of a record leaves the server.
import type { MarketingStoreOps } from "@payroll/marketing/marketing";
import {
  forPayments, orderTimeline, type TimelineEntry, type TimelineRecords,
} from "../../lib/order-timeline";
import { paymentsOn } from "../flags";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";
import { jobsOf, type JobRow } from "./mine-api";
import { chosenMotion } from "./mine-motion";

type Store = MarketingStoreOps;
type OfJob = "step-record" | "job-adjustment" | "job-hosting"
  | "job-approval" | "job-live-check" | "job-delivery";

/** The rows of one collection for one job; none when unreadable. */
async function rows(s: Store, client: string, c: OfJob, job: string) {
  const l = await s.list(client, c, (x) =>
    (x as { jobNumber?: string }).jobNumber === job);
  return l.ok ? l.records.map((r) => r.record) : [];
}

/** The job's documents, and the client brief, which belongs to the
 * client and is filed under no job. */
async function documentsOf(s: Store, client: string, job: string) {
  const l = await s.list(client, "document", (d) => d.jobNumber === job
    || (!d.jobNumber && d.envelope.artifact === "client-brief"));
  return l.ok ? l.records.map((r) => r.record) : [];
}

async function historyOfJob(s: Store, client: string, job: string) {
  const r = await s.range(client, "job-history",
    { from: `${job}/000000`, to: `${job}/999999`, limit: 1000 });
  return r.ok ? r.records.map((x) => x.record) : [];
}

/** When work on a step began: the job's step records, and, when the
 * job is the client's only website job, the effort rows written since
 * it was opened (they name no job; only artifact and time are read). */
async function startsOf(s: Store, client: string, job: string,
  openedAt: string, onlySite: boolean) {
  const steps = await rows(s, client, "step-record", job);
  const effort = onlySite ? await s.list(client, "effort", (x) =>
    x.startedAt >= openedAt) : undefined;
  return [...(steps as { artifact: string; started: string }[])
    .map((x) => ({ artifact: x.artifact, at: x.started })),
  ...(effort?.ok ? effort.records : []).map((x) => ({
    artifact: x.record.artifact, at: x.record.startedAt }))];
}

/** The website steps the records answer that make no timeline entry,
 * and the ones this order never takes. */
function flowOf(client: string, job: string,
  documents: readonly { envelope: { artifact: string;
    status: string } }[], hosted: boolean) {
  const filed = ["website-concept-pictures", "website-design",
    "website-motion"].filter((a) => documents.some((d) =>
    d.envelope.artifact === a && d.envelope.status === "signed-off"));
  const motion = chosenMotion(client, job);
  return { passed: [...filed, ...(motion ? ["website-motion-choice"] : []),
    ...(hosted ? ["hosting"] : [])],
  skipped: motion === "static" ? ["website-motion"] : [] };
}

async function jobRecords(s: Store, client: string, job: string,
  openedAt: string, onlySite: boolean) {
  const of = (c: OfJob) => rows(s, client, c, job) as Promise<never[]>;
  const [history, documents, starts, pick, more, changes, approvals,
    liveChecks, deliveries, hosting] = await Promise.all([
    historyOfJob(s, client, job), documentsOf(s, client, job),
    startsOf(s, client, job, openedAt, onlySite),
    s.get(client, "concept-pick", job),
    s.get(client, "concept-more", job), of("job-adjustment"),
    of("job-approval"), of("job-live-check"), of("job-delivery"),
    of("job-hosting")]);
  const records: TimelineRecords = { openedAt, history, documents, starts,
    changes, approvals, liveChecks, deliveries,
    pick: pick.ok ? pick.record : undefined,
    more: more.ok ? more.record : undefined };
  return { records,
    ...flowOf(client, job, documents, hosting.length > 0) };
}

/** The job the timeline is of and its order: the latest job, unless a
 * newer paid order has no job yet. A job never takes the order that
 * another job is. */
async function subjectOf(s: Store, client: string,
  jobs: readonly JobRow[]) {
  const job = jobs.at(-1);
  const l = await s.list(client, "signup-order");
  const orders = (l.ok ? l.records.map((r) => r.record) : [])
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!job) return { job, order: orders.at(-1) };
  const claimed = new Set(jobs.map((j) => j.order));
  const free = orders.filter((o) => !claimed.has(o.id) && !o.creditedTo);
  const newer = free.filter((o) => o.paidAt && o.createdAt > job.openedAt)
    .at(-1);
  if (newer) return { job: undefined, order: newer };
  const order = job.order ? orders.find((o) => o.id === job.order)
    : free.filter((o) => o.createdAt <= job.openedAt).at(-1);
  return { job, order };
}

/** Whether the job is a website, and whether it is the only one. */
async function siteJobs(s: Store, client: string, job: string) {
  const l = await s.list(client, "job");
  const sites = (l.ok ? l.records.map((r) => r.record) : [])
    .filter((j) => j.kind === "website");
  const website = sites.some((j) => j.number === job);
  return { website, onlySite: website && sites.length === 1 };
}

export type ClientTimeline = { entries: TimelineEntry[];
  /** The job is a website: the flow's steps to come apply. */
  website: boolean;
  /** The order has a payment to make or made. */
  pay: boolean;
  /** Flow steps the records answer that make no entry, and the ones
   * this order never takes. */
  passed?: string[]; skipped?: string[] };

/** The timeline of the client's latest job (or order with no job). */
export async function timelineOfClient(seat: Seat, client: string):
Promise<Result<ClientTimeline>> {
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok) return k;
  const jobs = await jobsOf(seat, client);
  if (!jobs.ok) return jobs;
  const s = k.value.ports.store;
  const { job, order } = await subjectOf(s, client, jobs.value);
  const kind = job ? await siteJobs(s, client, job.number)
    : { website: false, onlySite: false };
  const found = job ? await jobRecords(s, client, job.number,
    job.openedAt, kind.onlySite) : { records: {}, passed: [], skipped: [] };
  const all = orderTimeline({ ...found.records, order },
    job?.number ?? null);
  return yes({ entries: forPayments(all, paymentsOn()),
    website: kind.website, pay: paymentsOn() && order !== undefined,
    passed: found.passed, skipped: found.skipped });
}

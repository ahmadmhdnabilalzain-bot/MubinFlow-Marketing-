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
import { jobsOf } from "./mine-api";

type Store = MarketingStoreOps;
type OfJob = "step-record" | "job-adjustment"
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

/** When work on a step began: the job's step records, and the effort
 * rows written since the job was opened (only artifact and time). */
async function startsOf(s: Store, client: string, job: string,
  openedAt: string) {
  const steps = await rows(s, client, "step-record", job);
  const effort = await s.list(client, "effort", (x) =>
    x.startedAt >= openedAt);
  return [...(steps as { artifact: string; started: string }[])
    .map((x) => ({ artifact: x.artifact, at: x.started })),
  ...(effort.ok ? effort.records : []).map((x) => ({
    artifact: x.record.artifact, at: x.record.startedAt }))];
}

async function jobRecords(s: Store, client: string, job: string,
  openedAt: string): Promise<TimelineRecords> {
  const of = (c: OfJob) => rows(s, client, c, job) as Promise<never[]>;
  const [history, documents, starts, pick, more, changes, approvals,
    liveChecks, deliveries] = await Promise.all([
    historyOfJob(s, client, job), documentsOf(s, client, job),
    startsOf(s, client, job, openedAt),
    s.get(client, "concept-pick", job),
    s.get(client, "concept-more", job), of("job-adjustment"),
    of("job-approval"), of("job-live-check"), of("job-delivery")]);
  return { openedAt, history, documents, starts, changes, approvals, liveChecks,
    deliveries, pick: pick.ok ? pick.record : undefined,
    more: more.ok ? more.record : undefined };
}

/** The order of a job, or else the client's newest order. */
async function orderRecord(s: Store, client: string,
  order: string | undefined) {
  if (order) {
    const g = await s.get(client, "signup-order", order);
    return g.ok ? g.record : undefined;
  }
  const l = await s.list(client, "signup-order");
  return l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).at(-1)
    : undefined;
}

export type ClientTimeline = { entries: TimelineEntry[];
  /** The job is a website: the flow's steps to come apply. */
  website: boolean;
  /** The order has a payment to make or made. */
  pay: boolean };

/** The timeline of the client's latest job (or order with no job). */
export async function timelineOfClient(seat: Seat, client: string):
Promise<Result<ClientTimeline>> {
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok) return k;
  const jobs = await jobsOf(seat, client);
  if (!jobs.ok) return jobs;
  const job = jobs.value.at(-1);
  const s = k.value.ports.store;
  const order = await orderRecord(s, client, job?.order);
  const records = job
    ? await jobRecords(s, client, job.number, job.openedAt) : {};
  const all = orderTimeline({ ...records, order }, job?.number ?? null);
  const kind = job ? await s.get(client, "job", job.number) : undefined;
  return yes({ entries: forPayments(all, paymentsOn()),
    website: kind?.ok === true && kind.record.kind === "website",
    pay: paymentsOn() && order !== undefined });
}

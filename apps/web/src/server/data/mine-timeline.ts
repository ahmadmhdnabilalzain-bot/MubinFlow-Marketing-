// Reads the records of the seat's own client's latest order for its
// timeline (LEDGER 4yn). It only reads and hands them to the mapping in
// lib/order-timeline.ts; nothing else of a record leaves the server.
import { awaitsPayment } from "../made-work";
import { marketingJobEventKey } from "@payroll/contract";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";
import { beforePayment,
  forPayments, orderTimeline, type TimelineEntry, type TimelineRecords,
} from "../../lib/order-timeline";
import type { Service } from "../../lib/order-flows";
import {
  adsView, logoView, siteView, socialView, type ServiceView,
} from "../../lib/service-timeline";
import { loadServer } from "../load";
import { endedFrom, type Ended } from "../../lib/ended";
import type * as Node from "../service-timeline-node";
import { paymentsOn } from "../flags";
import { siteDocsOf } from "../client-docs";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";
import { chosenMotion } from "./mine-motion";
import { jobsOf, type JobRow } from "./mine-api";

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

const PAGE = 1000;

/** Every event of the job's history, read page by page. */
async function historyOfJob(s: Store, client: string, job: string) {
  const all = [];
  let from = `${job}/000000`;
  for (;;) {
    const r = await s.range(client, "job-history",
      { from, to: `${job}/999999`, limit: PAGE });
    if (!r.ok) return all;
    all.push(...r.records.map((x) => x.record));
    const last = all.at(-1);
    if (r.records.length < PAGE || !last) return all;
    from = marketingJobEventKey({ jobNumber: job, seq: last.seq + 1 });
  }
}

type Doc = { jobNumber?: string | undefined;
  envelope: { artifact: string; version: number } };
type Event = { kind: string; step?: string | undefined;
  ref?: string | undefined };

/** The client brief belongs to no job. A later job shows an approval of
 * it only when that job's own history records it. */
function ofThisJob<D extends Doc>(docs: D[], history: readonly Event[],
  first: boolean): D[] {
  return docs.filter((d) => first || d.jobNumber
    || history.some((h) => h.kind === "client-approval"
      && h.step === "client-brief"
      && new RegExp(`(^|\\D)v?${d.envelope.version}$`).test(h.ref ?? "")));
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

async function jobRecords(s: Store, client: string, job: string,
  openedAt: string, onlySite: boolean, first: boolean) {
  const of = (c: OfJob) => rows(s, client, c, job) as Promise<never[]>;
  const [history, documents, starts, pick, more, changes, approvals,
    liveChecks, deliveries, hosting] = await Promise.all([
    historyOfJob(s, client, job), documentsOf(s, client, job),
    startsOf(s, client, job, openedAt, onlySite),
    s.get(client, "concept-pick", job),
    s.get(client, "concept-more", job), of("job-adjustment"),
    of("job-approval"), of("job-live-check"), of("job-delivery"),
    of("job-hosting")]);
  const records: TimelineRecords = { openedAt, history, starts,
    documents: ofThisJob(documents, history, first),
    changes, approvals, liveChecks, deliveries,
    pick: pick.ok ? pick.record : undefined,
    more: more.ok ? more.record : undefined };
  return { records, passed: hosting.length > 0 ? ["hosting"] : [] };
}

/** The job the timeline is of and its order: the latest job, unless a
 * newer paid order has no job yet. A job never takes the order that
 * another job is. */
async function subjectOf(s: Store, client: string,
  jobs: readonly JobRow[]) {
  const job = jobs.at(-1);
  const l = await s.list(client, "signup-order");
  const orders = (l.ok ? l.records.map((r) => r.record) : [])
    .filter((o) => !o.replacedBy)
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
  /** Flow steps the records answer that make no entry. */
  passed?: string[];
  service?: Service | undefined;
  /** A change the client asked for is being made. */
  withUs?: boolean;
  /** How it ended, from its records; unset while under way. */
  ended?: Ended | undefined;
  /** The order's payment is still to be made. */
  owed?: boolean;
  /** The order and job this is of: where its steps are taken. */
  order?: string | undefined; job?: string | null;
  /** The order's half and the other half of a combined order. */
  half?: "logo" | "website"; also?: ClientTimeline };

const SERVICE: Record<string, Service> = { "website": "website",
  "organic-social": "social", "logo-identity": "logo",
  "paid-social": "ads" };

type Order = Awaited<ReturnType<typeof subjectOf>>["order"];
type Job = JobRow | undefined;

/** What a social, logo or ads order's own records say. */
async function serviceView(service: Service | undefined, client: string,
  order: string | undefined): Promise<ServiceView | undefined> {
  if (!order || !service || service === "website") return;
  const node = await loadServer<typeof Node>("service-timeline-node.ts");
  if (service === "social") {
    return socialView(await node.socialRaw(client, order));
  }
  if (service === "logo") {
    return logoView(await node.logoRaw(client, order));
  }
  return adsView(await node.adsRaw(client, order));
}

/** The choice the client made on the job page is on the order file,
 * where no document records it. */
function motionOf(client: string, job: Job): string[] {
  const m = job ? chosenMotion(client, job.number) : null;
  if (!m) return [];
  return m === "live-3d" ? ["motion-chosen"]
    : ["motion-chosen", "motion-applies"];
}

/** The timeline of one order and its job, if it has one. */
async function timelineOf(seat: Seat, s: Store, client: string,
  job: Job, order: Order, first: boolean): Promise<ClientTimeline> {
  const kind = job ? await siteJobs(s, client, job.number)
    : { website: false, onlySite: false };
  const service = SERVICE[order?.service ?? ""]
    ?? (kind.website ? "website" : undefined);
  const found = job ? await jobRecords(s, client, job.number,
    job.openedAt, kind.onlySite, first) : { records: {}, passed: [] };
  const site: TimelineRecords = { ...found.records, order,
    orderId: order?.id };
  const own = await serviceView(service, client, order?.id)
    ?? (service === "website" ? { ...siteView(site), facts: [] }
      : undefined);
  const docs = service === "website" ? await siteDocsOf(seat, client) : null;
  const all = orderTimeline({ ...site,
    extra: [...own?.facts ?? [], ...docs?.facts ?? []] },
  job?.number ?? null);
  const passed = [...found.passed, ...own?.passed ?? [],
    ...(service === "website" ? motionOf(client, job) : [])];
  const ended = endedFrom(found.records.history ?? [],
    [...passed, ...all.map((e) => e.step)]);
  if (ended) passed.push("finished");
  const owed = awaitsPayment(order);
  return { ended,
    entries: forPayments(owed ? beforePayment(all) : all, paymentsOn()),
    order: order?.id, job: job?.number ?? null, owed,
    website: service === "website", service,
    pay: paymentsOn() && order !== undefined,
    passed, withUs: own?.withUs ?? false };
}

/** A combined order stands on one brief: its website half takes the
 * client's approval of it, whichever job is the first. */
async function sharedBrief(s: Store, client: string,
  t: ClientTimeline): Promise<ClientTimeline> {
  const l = await s.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief" && !!d.envelope.clientApproval);
  return t.website && l.ok && l.records.length > 0
    ? { ...t, passed: [...t.passed ?? [], "brief-signed"] } : t;
}

/** The other half of a combined logo and website order. */
async function halves(seat: Seat, s: Store, client: string,
  jobs: readonly JobRow[], one: ClientTimeline,
  order: Order): Promise<ClientTimeline> {
  if (!order) return one;
  const node = await loadServer<typeof Node>("service-timeline-node.ts");
  const combo = await node.comboOf(client, order.id);
  if (!combo?.logo || !combo.website) return one;
  const half = combo.logo === order.id ? "logo" : "website";
  const rest = half === "logo" ? "website" : "logo";
  const l = await s.get(client, "signup-order", combo[rest]!);
  if (!l.ok) return one;
  const job = jobs.find((j) => j.order === l.record.id);
  const also = await timelineOf(seat, s, client, job, l.record,
    job?.number === jobs[0]?.number);
  return { ...await sharedBrief(s, client, one), half,
    also: { ...await sharedBrief(s, client, also), half: rest } };
}

/** The timeline of the client's latest job (or order with no job). */
export async function timelineOfClient(seat: Seat, client: string):
Promise<Result<ClientTimeline>> {
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok) return k;
  const jobs = await jobsOf(seat, client);
  if (!jobs.ok) return jobs;
  const s = k.value.ports.store;
  const { job, order } = await subjectOf(s, client, jobs.value);
  const one = await timelineOf(seat, s, client, job, order,
    jobs.value.length < 2);
  return yes(await halves(seat, s, client, jobs.value, one, order));
}

/** The timeline of each named order, with its job when it has one. */
export async function timelinesByOrder(seat: Seat, client: string,
  ids: readonly string[]): Promise<Map<string, ClientTimeline>> {
  const out = new Map<string, ClientTimeline>();
  if (ids.length === 0) return out;
  const k = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!k.ok) return out;
  const jobs = await jobsOf(seat, client);
  if (!jobs.ok) return out;
  const s = k.value.ports.store;
  for (const id of ids) {
    const o = await s.get(client, "signup-order", id);
    if (!o.ok) continue;
    const job = jobs.value.find((j) => j.order === id);
    out.set(id, await timelineOf(seat, s, client, job, o.record,
      job?.number === jobs.value[0]?.number));
  }
  return out;
}

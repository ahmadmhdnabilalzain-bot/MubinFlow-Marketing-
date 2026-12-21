// The client's own timeline of an order (LEDGER 4yn): the one mapping
// from record kinds to client-facing steps. Every entry is made from a
// record and its time; nothing is typed by hand. Only the kind, the
// time and a link leave this file, so a cost, an agent, a model, a
// review note or a refusal in a record can never reach the page.
import { qualityOf, type BuildBody, type QaBody } from "./job-quality";

type Page = "orders" | "brief" | "concepts" | "job";

/** The steps in the order the work goes (ties and date-only times
 * follow it), each with the page its item is on. The client's words
 * for a step are the client line `timeline.<step>`. */
export const TIMELINE_STEPS = {
  "order-placed": "orders", "paid": "orders", "brief-signed": "brief",
  "brief-amended": "brief", "concepts-shown": "concepts",
  "concepts-asked": "concepts", "concept-picked": "concepts",
  "pictures-made": "job", "build-started": "job",
  "build-finished": "job", "ready-for-review": "job",
  "change-asked": "job", "approved": "job", "delivered": "job",
  "site-live": "job",
} as const satisfies Record<string, Page>;

export type TimelineStep = keyof typeof TIMELINE_STEPS;
/** `at` is a full time, or a day when the record holds only a day. */
export type TimelineEntry = { step: TimelineStep; at: string;
  href: string | null };
export type TimelineFact = { step: TimelineStep; at: string };

export type TimelineDoc = { envelope: { artifact: string;
  version: number; status: string; date?: string | undefined;
  clientApproval?: { date: string } | undefined }; body?: unknown };

/** What the order's store holds, as far as the timeline reads it. */
export type TimelineRecords = {
  order?: { createdAt: string; paidAt?: string | undefined } | undefined;
  /** When the job was opened: the order placed, with no order record. */
  openedAt?: string | undefined;
  history?: readonly { at: string; kind: string;
    step?: string | undefined; ref?: string | undefined }[];
  documents?: readonly TimelineDoc[];
  /** Times work on a step began (step records and effort rows). */
  starts?: readonly { artifact: string; at: string }[];
  pick?: { firstAt: string } | undefined;
  more?: { at: string } | undefined;
  changes?: readonly { askedAt: string }[];
  approvals?: readonly { at: string }[];
  liveChecks?: readonly { at: string; passed: boolean }[];
  deliveries?: readonly { at: string }[];
};

const BUILD_STEPS = ["website-design", "website-motion", "website-build"];

const docsOf = (r: TimelineRecords, artifact: string) =>
  [...r.documents ?? []].filter((d) => d.envelope.artifact === artifact)
    .sort((a, b) => a.envelope.version - b.envelope.version);

/** When a version of a document was filed (or approved): the job's own
 * event for it, else the day written on the document. */
function timeOf(r: TimelineRecords, d: TimelineDoc,
  kinds: readonly string[], day = d.envelope.date): string | undefined {
  const version = new RegExp(`(^|\\D)v?${d.envelope.version}$`);
  const e = r.history?.find((h) => kinds.includes(h.kind)
    && h.step === d.envelope.artifact && version.test(h.ref ?? ""));
  return e?.at ?? day;
}
const SAVED = ["version-saved", "sign-off"];

const fact = (step: TimelineStep, at: string | undefined):
  TimelineFact[] => at ? [{ step, at }] : [];

function briefFacts(r: TimelineRecords): TimelineFact[] {
  const approved = new Map(docsOf(r, "client-brief")
    .filter((d) => d.envelope.clientApproval)
    .map((d) => [d.envelope.version, d]));
  const signed = [...approved.values()].flatMap((d) => fact(
    "brief-signed", timeOf(r, d, ["client-approval"],
      d.envelope.clientApproval?.date)));
  const amended = (r.history ?? []).filter((h) => h.kind === "order-file"
    && /^amendment-\d+$/.test(h.ref ?? ""))
    .flatMap((h) => fact("brief-amended", h.at));
  return [...signed, ...amended];
}

const passed = (d: TimelineDoc) => {
  const rows = (d.body as { previews?: { outcome?: string }[] }
    | undefined)?.previews;
  return rows?.some((p) => p.outcome === "passed") === true;
};

/** Concepts, only once paid (LEDGER 4re). */
function conceptFacts(r: TimelineRecords): TimelineFact[] {
  if (r.order && !r.order.paidAt) return [];
  const shown = docsOf(r, "concept-preview").filter(passed)
    .flatMap((d) => fact("concepts-shown", timeOf(r, d, SAVED)));
  return [...shown, ...fact("concepts-asked", r.more?.at),
    ...fact("concept-picked", r.pick?.firstAt)];
}

function buildStart(r: TimelineRecords): string | undefined {
  const times = [...r.starts ?? [], ...(r.history ?? [])
    .map((h) => ({ artifact: h.step ?? "", at: h.at }))]
    .filter((x) => BUILD_STEPS.includes(x.artifact)).map((x) => x.at);
  return times.sort()[0];
}

/** Ready for review: the latest signed-off check passed for the latest
 * build, as the job page reads it. */
function readyAt(r: TimelineRecords): string | undefined {
  const qa = docsOf(r, "qa-report").at(-1);
  const build = docsOf(r, "website-build").at(-1);
  if (!qa || !build || qa.envelope.status !== "signed-off") return;
  const ok = qualityOf(qa.body as QaBody, build.body as BuildBody);
  return ok ? timeOf(r, qa, SAVED) : undefined;
}

function buildFacts(r: TimelineRecords): TimelineFact[] {
  const pictures = docsOf(r, "website-visuals")
    .find((d) => d.envelope.status === "signed-off");
  const build = docsOf(r, "website-build")[0];
  return [
    ...fact("pictures-made", pictures && timeOf(r, pictures, SAVED)),
    ...fact("build-started", buildStart(r)),
    ...fact("build-finished", build && timeOf(r, build, SAVED)),
    ...fact("ready-for-review", readyAt(r))];
}

/** Every step the records show, one fact for each record. */
export function timelineFacts(r: TimelineRecords): TimelineFact[] {
  const live = (r.liveChecks ?? []).filter((c) => c.passed)
    .map((c) => c.at).sort()[0];
  return [...fact("order-placed", r.order?.createdAt ?? r.openedAt),
    ...fact("paid", r.order?.paidAt), ...briefFacts(r),
    ...conceptFacts(r), ...buildFacts(r),
    ...(r.changes ?? []).flatMap((c) => fact("change-asked", c.askedAt)),
    ...(r.approvals ?? []).flatMap((a) => fact("approved", a.at)),
    ...(r.deliveries ?? []).flatMap((d) => fact("delivered", d.at)),
    ...fact("site-live", live)];
}

const rank = (s: TimelineStep) =>
  Object.keys(TIMELINE_STEPS).indexOf(s);
const dayOnly = (at: string) => at.length === 10;

/** A day-only time sorts after that day's earlier steps. */
function sortTime(f: TimelineFact, all: readonly TimelineFact[]) {
  if (!dayOnly(f.at)) return Date.parse(f.at);
  const before = all.filter((x) => !dayOnly(x.at)
    && x.at.startsWith(f.at) && rank(x.step) < rank(f.step));
  return Math.max(Date.parse(f.at), ...before.map((x) =>
    Date.parse(x.at)));
}

function hrefOf(page: Page, job: string | null): string | null {
  if (page === "orders") return "/client/orders";
  if (page === "brief") return "/client/brief";
  if (!job) return null;
  return page === "concepts" ? `/client/job/${job}/concepts`
    : `/client/job/${job}`;
}

/** The client's timeline, newest first. */
export function orderTimeline(r: TimelineRecords, job: string | null):
  TimelineEntry[] {
  const all = timelineFacts(r);
  return all.map((f) => ({ f, t: sortTime(f, all) }))
    .sort((a, b) => b.t - a.t || rank(b.f.step) - rank(a.f.step))
    .map(({ f }) => ({ step: f.step, at: f.at,
      href: hrefOf(TIMELINE_STEPS[f.step], job) }));
}

/** With payments off no client page speaks of paying (LEDGER 4qq). */
export const forPayments = (entries: TimelineEntry[], on: boolean) =>
  on ? entries : entries.filter((e) => e.step !== "paid");

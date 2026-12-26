// The client's own timeline of an order (LEDGER 4yn): the one mapping
// from record kinds to client-facing steps. Every entry is made from a
// record and its time; nothing is typed by hand. Only the kind, the
// time and a link leave this file, so a cost, an agent, a model, a
// review note or a refusal in a record can never reach the page.
import { TIME_ZONE } from "../i18n/config";
import { splitHeadline } from "./concept-rules";
import { qualityOf, type BuildBody, type QaBody } from "./job-quality";

type Page = "orders" | "brief" | "concepts" | "job" | "month"
  | "messages" | "figures" | "documents";

/** The steps in the order the work goes (ties and date-only times
 * follow it), each with the page that shows something of that step, or
 * null where no page does (then no link). The client's words for a
 * step are the client line `timeline.<step>`. */
export const TIMELINE_STEPS = {
  "order-placed": null, "paid": "orders", "brief-signed": "brief",
  "brief-amended": "brief", "concepts-written": null,
  "concepts-shown": "concepts", "concepts-asked": "concepts",
  "concept-picked": "concepts", "pictures-made": null,
  "documents-ready": "documents", "documents-changed": "documents",
  "documents-approved": "documents",
  "build-started": null, "build-finished": "job",
  "ready-for-review": "job", "change-asked": "job", "approved": "job",
  "social-briefed": null, "social-shown": "month",
  "social-changed": "month", "social-approved": "month",
  "social-silence": "month", "social-settled": "month",
  "social-delivered": "messages",
  "logo-briefed": null,
  "logo-shown": "messages", "logo-more": null, "logo-picked": null,
  "logo-changed": null, "logo-updated": "messages",
  "logo-files": "messages", "logo-checked": null,
  "logo-accepted": null, "logo-delivered": "messages",
  "ads-linked": null, "ads-planned": null, "ads-shown": "messages",
  "ads-changed": null, "ads-built": null, "ads-money": null,
  "ads-live": "figures",
  "delivered": "job", "site-live": "job",
} as const satisfies Record<string, Page | null>;

export type TimelineStep = keyof typeof TIMELINE_STEPS;
/** `at` is a full time, or a day when the record holds only a day. */
export type Name = { en: string; ar: string };
export type TimelineFact = { step: TimelineStep; at: string;
  /** The concept's own name, where the step is about one. */
  name?: Name };
export type TimelineEntry = TimelineFact & { href: string | null };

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
  pick?: { firstAt: string; pick?: string } | undefined;
  more?: { at: string } | undefined;
  changes?: readonly { askedAt: string }[];
  approvals?: readonly { at: string }[];
  liveChecks?: readonly { at: string; passed: boolean }[];
  deliveries?: readonly { at: string }[];
  /** Facts of a social, logo or ads order (service-timeline). */
  extra?: readonly TimelineFact[];
  /** The order's id, for the pages kept by order. */
  orderId?: string | undefined;
};

/** What may have happened before an order is paid: no work is made
 * before payment (LEDGER 5dw). */
const BEFORE_PAYMENT: readonly TimelineStep[] = ["order-placed",
  "brief-signed", "brief-amended", "social-briefed", "logo-briefed",
  "ads-linked"];

/** The entries of an order that waits for payment: made work is never
 * listed. A service's own record of payment counts as payment. */
export const beforePayment = <T extends { step: TimelineStep }>(
  entries: readonly T[]): T[] => entries.some((e) => e.step === "paid")
  ? [...entries]
  : entries.filter((e) => BEFORE_PAYMENT.includes(e.step));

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

/** The rows of one list in a document's body. */
const listOf = (d: TimelineDoc, key: string) =>
  ((d.body as Record<string, unknown> | undefined)?.[key] ?? []) as
    Record<string, unknown>[];

const ready = (d: TimelineDoc) =>
  (d.body as { status?: string } | undefined)?.status === "ready";

const passed = (d: TimelineDoc, key: string) =>
  listOf(d, key).some((p) => p["outcome"] === "passed");

/** The rows a concept's name may come from, the newest set first. A
 * held set or a concept that did not pass was never shown. */
function namedRows(r: TimelineRecords) {
  const latest = (artifact: string) => docsOf(r, artifact).reverse();
  const shown = (artifact: string, key: string) => latest(artifact)
    .flatMap((d) => listOf(d, key))
    .filter((p) => p["outcome"] === "passed");
  return [
    ...shown("concept-preview", "previews"),
    ...shown("card-preview", "cards"),
    ...latest("concept-cards").filter(ready)
      .flatMap((d) => listOf(d, "kept")
        .map((k) => k["filled"] as Record<string, unknown> | undefined))];
}

/** A concept's name is its headline, from whichever record holds it:
 * the previews, the card pictures or the cards (LEDGER 4yg). */
function nameOf(r: TimelineRecords, concept: string | undefined):
  Name | undefined {
  const row = namedRows(r).find((x) => x
    && [x["concept"], x["card"], x["id"]].includes(concept));
  const head = concept ? row?.["headline"] : undefined;
  if (typeof head !== "string" || head === "") return undefined;
  const { en, ar } = splitHeadline(head);
  return { en, ar: ar || en };
}

function pickFacts(r: TimelineRecords): TimelineFact[] {
  if (!r.pick) return [];
  const name = nameOf(r, r.pick.pick);
  return [{ step: "concept-picked", at: r.pick.firstAt,
    ...(name ? { name } : {}) }];
}

/** Concepts, only once paid (LEDGER 4re): the cards of the card path
 * and their pictures, or the concept previews. */
function conceptFacts(r: TimelineRecords): TimelineFact[] {
  if (r.order && !r.order.paidAt) return [];
  const written = docsOf(r, "concept-cards").filter(ready)
    .flatMap((d) => fact("concepts-written", timeOf(r, d, SAVED)));
  const shown = [
    ...docsOf(r, "concept-preview").filter((d) => passed(d, "previews")),
    ...docsOf(r, "card-preview").filter((d) => passed(d, "cards"))]
    .flatMap((d) => fact("concepts-shown", timeOf(r, d, SAVED)));
  return [...written, ...shown, ...fact("concepts-asked", r.more?.at),
    ...pickFacts(r)];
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

/** Every step the records show, one fact for each record with a date
 * that can be read: a broken one is left out, never shown or guessed. */
export function timelineFacts(r: TimelineRecords): TimelineFact[] {
  const live = (r.liveChecks ?? []).filter((c) => c.passed)
    .map((c) => c.at).sort()[0];
  const all = [...fact("order-placed", r.order?.createdAt ?? r.openedAt),
    ...fact("paid", r.order?.paidAt), ...briefFacts(r),
    ...conceptFacts(r), ...buildFacts(r),
    ...(r.changes ?? []).flatMap((c) => fact("change-asked", c.askedAt)),
    ...(r.approvals ?? []).flatMap((a) => fact("approved", a.at)),
    ...(r.deliveries ?? []).flatMap((d) => fact("delivered", d.at)),
    ...fact("site-live", live),
    // a payment already on the order is not listed a second time
    ...(r.extra ?? []).filter((f) => f.step !== "paid"
      || !r.order?.paidAt)];
  return all.filter((f) => !Number.isNaN(Date.parse(f.at)));
}

const rank = (s: TimelineStep) =>
  Object.keys(TIMELINE_STEPS).indexOf(s);
const dayOnly = (at: string) => at.length === 10;

/** The UAE calendar day of a full time, as YYYY-MM-DD. */
const uaeDay = (at: string) => new Intl.DateTimeFormat("en-CA",
  { timeZone: TIME_ZONE }).format(Date.parse(at));

/** A day-only time is a UAE day: it sorts from that day's start, and
 * after the earlier steps of the same day. */
function sortTime(f: TimelineFact, all: readonly TimelineFact[]) {
  if (!dayOnly(f.at)) return Date.parse(f.at);
  const before = all.filter((x) => !dayOnly(x.at)
    && uaeDay(x.at) === f.at && rank(x.step) < rank(f.step));
  return Math.max(Date.parse(`${f.at}T00:00:00+04:00`),
    ...before.map((x) => Date.parse(x.at)));
}

function hrefOf(page: Page | null, job: string | null,
  order: string | undefined): string | null {
  if (!page) return null;
  if (page === "month") return order ? `/client/month/${order}` : null;
  if (page === "messages") return "/client/messages";
  if (page === "figures") return "/client/ads-figures";
  if (page === "documents") return "/client/documents";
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
    .map(({ f }) => ({ ...f,
      href: hrefOf(TIMELINE_STEPS[f.step], job, r.orderId) }));
}

/** With payments off no client page speaks of paying (LEDGER 4qq). */
export const forPayments = (entries: TimelineEntry[], on: boolean) =>
  on ? entries : entries.filter((e) => e.step !== "paid");

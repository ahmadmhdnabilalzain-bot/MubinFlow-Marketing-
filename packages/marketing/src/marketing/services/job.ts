// Jobs (LEDGER 4ki): a request is opened as a job under its client's
// folder, and everything that happens in it is written once to its
// history, in order, with who did it. A write of a record and its
// history entry is one transaction: both are kept or neither.
import {
  marketingPointWords,
  MARKETING_REVISION_ROUNDS,
  MarketingStoredDocument, marketingDocumentStorageKey,
  MARKETING_OLD_COPY, marketingIsOldCopy,
  marketingJobNumberShown, marketingStepRecordKey,
  type MarketingCostEntry, type MarketingJob, type MarketingJobBy,
  type MarketingJobEvent, type MarketingJobEventKind,
  type MarketingJobReview, type MarketingJobTest, type MarketingOrderFile,
  type MarketingStepPoint, type MarketingStepRecord,
  type MarketingVisualEvidence,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingCollection } from "../ports/collections";
import type { MarketingStore, MarketingStoreOps } from "../ports/store";
import { marketingLaunchProblems } from "./job-launch-gate";
import { marketingTalkHold } from "./talks";

/** What the job functions need: the Store and the time. */
export type MarketingJobEnv = { store: MarketingStore; now: () => string;
  /** The pictures filed per floor reference (LEDGER 4nt). */
  evidence?: MarketingVisualEvidence;
  /** The fingerprint of what stands now for a website job, where the
   * host holds the build; undefined: nothing here to compare with. */
  stands?: (client: string, job: string) => Promise<string | undefined>;
  /** Our own site only: the version the owner passed beside the sector's
   * references. Their pass answers for the floor verdicts of it. */
  ownerPassed?: number;
  /** The order's approval no longer counts for its newest build: one
   * given no later than this is not "already approved". */
  voidedAt?: string };
type Env = MarketingJobEnv;
type By = MarketingJobBy;
type Key = MarketingStepKey;
type A<T extends object> = Promise<MarketingAnswer<T, string>>;
type Event = { client: string; job: string; by: By;
  kind: MarketingJobEventKind; step?: string; ref?: string;
  what: string;
  /** An order closed for the client's silence (LEDGER 4rg): no launch
   * is needed, as the site was never made live. */
  silence?: true };

/** What may still be written to a closed job: a delivered site whose
 * client later names a host (LEDGER 4qt). Nothing else. */
const AFTER_CLOSE: readonly MarketingJobEventKind[] = ["hosting-recorded",
  "follow-up"];

const pad = (n: number) => String(n).padStart(6, "0");

/** Closes a job whose client went silent after paying (LEDGER 4rg),
 * inside a transaction the caller holds. The client's app reads the
 * order as closed from this event. */
export const marketingCloseForSilence = (tx: MarketingStoreOps,
  now: () => string, i: { client: string; job: string; by: By }) =>
  appendIn(tx, now, { client: i.client, job: i.job, by: i.by,
    kind: "closed", ref: "silence", silence: true,
    what: "Order closed: 30 days without the client after payment, "
      + "no refund. A new order is needed." });

/** Writes one event inside a transaction the caller holds. */
export const marketingLogIn = (tx: MarketingStoreOps, now: () => string,
  e: Event) => appendIn(tx, now, e);

/** The last event of a job, read page by page. */
export async function marketingLastJobEvent(ops: MarketingStoreOps,
  client: string,
  job: string): A<{ last: MarketingJobEvent | null }> {
  let from = `${job}/${pad(0)}`, last: MarketingJobEvent | null = null;
  for (;;) {
    const r = await ops.range(client, "job-history",
      { from, to: `${job}/${pad(999_999)}`, limit: 1000 });
    if (!r.ok) return r;
    const end = r.records.at(-1);
    if (!end) return marketingOk({ last });
    last = end.record as MarketingJobEvent;
    if (r.records.length < 1000) return marketingOk({ last });
    from = `${job}/${pad(last.seq + 1)}`;
  }
}

/** Writes the next event of a job: after the last one, not before it
 * in time, and never after the job is closed. */
async function appendIn(ops: MarketingStoreOps, now: () => string,
  e: Event, stands?: string): A<{ event: MarketingJobEvent }> {
  const job = await ops.get(e.client, "job", e.job);
  if (!job.ok) return marketingRefuse("no-job", "no such job");
  const l = await marketingLastJobEvent(ops, e.client, e.job);
  if (!l.ok) return l;
  if (l.last?.kind === "closed" && !AFTER_CLOSE.includes(e.kind)) {
    return marketingRefuse("job-closed", "the job is closed");
  }
  if (e.kind === "closed" || e.kind === "delivered") {
    const talks = await marketingTalkHold(ops, e.client, e.job);
    if (talks !== null) return marketingRefuse("not-ready", talks);
  }
  if (e.kind === "closed" && job.record.kind === "website"
    && !e.silence) {
    const p = await marketingLaunchProblems(ops, e.client, e.job,
      { stands });
    if (p.length) return marketingRefuse("not-live", p.join("; "));
  }
  const at = now();
  if (l.last && at < l.last.at) {
    return marketingRefuse("out-of-order", "earlier than the last event");
  }
  const event: MarketingJobEvent = { client: e.client,
    jobNumber: e.job, seq: (l.last?.seq ?? 0) + 1, at, by: e.by,
    kind: e.kind, ...(e.step ? { step: e.step } : {}),
    ...(e.ref ? { ref: e.ref } : {}), what: e.what };
  const made = await ops.create(e.client, "job-history", event);
  return made.ok ? marketingOk({ event }) : made;
}

type OpenIn = { client: string; kind: string; title: string;
  order?: string; by: By };

/** Opens a job inside a transaction the caller holds, so the caller
 * can write a record that names it in the same transaction. */
export async function marketingOpenJobIn(tx: MarketingStoreOps,
  now: () => string, i: OpenIn): A<{ job: MarketingJob }> {
  const file = await tx.get(i.client, "client-file", i.client);
  if (!file.ok) return marketingRefuse("no-folder", "no folder yet");
  const all = await tx.list(i.client, "job");
  if (!all.ok) return all;
  const n = all.records.reduce((m, x) => Math.max(m, x.record.n), 0) + 1;
  const job: MarketingJob = { client: i.client,
    number: marketingJobNumberShown(file.record.number, n), n,
    kind: i.kind, title: i.title,
    ...(i.order ? { order: i.order } : {}),
    revisionRounds: MARKETING_REVISION_ROUNDS, openedBy: i.by,
    openedAt: now() };
  const made = await tx.create(i.client, "job", job);
  if (!made.ok) return made;
  const ev = await appendIn(tx, now, { client: i.client,
    job: job.number, by: i.by, kind: "opened",
    what: `Job opened: ${i.title}` });
  return ev.ok ? marketingOk({ job }) : ev;
}

/** Opens a job for a client: the next number under the client's
 * number, and its first history entry. */
export function marketingOpenJob(env: Env, i: OpenIn):
  A<{ job: MarketingJob }> {
  return env.store.transaction(i.client,
    (tx) => marketingOpenJobIn(tx, env.now, i));
}

/** Writes one event to a job's history. */
export function marketingLogEvent(env: Env, e: Event):
  A<{ event: MarketingJobEvent }> {
  return env.store.transaction(e.client, async (tx) => appendIn(tx,
    env.now, e, e.kind === "closed"
      ? await env.stands?.(e.client, e.job) : undefined));
}

/** Writes one record and its event together. */
function fileWith(env: Env, collection: MarketingCollection,
  record: { client: string }, e: Event): A<object> {
  return env.store.transaction(record.client, async (tx) => {
    const made = await tx.create(record.client, collection, record);
    if (!made.ok) return made;
    const ev = await appendIn(tx, env.now, e);
    return ev.ok ? marketingOk() : ev;
  });
}

/** Files a new version of a step's work under the job. */
export async function marketingSaveVersion(env: Env, by: By,
  doc: unknown): A<{ key: string }> {
  if (marketingIsOldCopy(doc)) {
    return marketingRefuse("invalid-record", MARKETING_OLD_COPY);
  }
  const d = MarketingStoredDocument.safeParse(doc);
  if (!d.success || !d.data.jobNumber) {
    return marketingRefuse("invalid-record", "a document of a job");
  }
  const key = marketingDocumentStorageKey(d.data);
  const r = await fileWith(env, "document", d.data, { client: d.data.client,
    job: d.data.jobNumber, by, kind: "version-saved",
    step: d.data.envelope.artifact, ref: key,
    what: `Version ${d.data.envelope.version} of `
      + d.data.envelope.artifact });
  return r.ok ? marketingOk({ key }) : r;
}

/** Files a new version of the job's order file. */
export function marketingFileOrderFile(env: Env, o: MarketingOrderFile):
  A<object> {
  return fileWith(env, "order-file", o, { client: o.client,
    job: o.jobNumber, by: o.by, kind: "order-file",
    ref: `v${o.version}`, what: `Order file version ${o.version}` });
}

/** Files a review of a version. */
export function marketingFileReview(env: Env, r: MarketingJobReview):
  A<object> {
  return fileWith(env, "job-review", r, { client: r.client,
    job: r.jobNumber, by: { kind: "agent", id: r.reviewer },
    kind: "review-filed", step: r.artifact, ref: r.id,
    what: `Review of version ${r.version}: ${r.verdict}` });
}

/** Files a live test run. */
export function marketingFileTest(env: Env, t: MarketingJobTest): A<object> {
  return fileWith(env, "job-test", t, { client: t.client, job: t.jobNumber,
    by: t.by, kind: "test-run", ref: t.id,
    what: `Test ${t.passed ? "passed" : "failed"}: ${t.scenario}` });
}

/** Files a cost entry that names its job. */
export async function marketingFileCost(env: Env, by: By,
  c: MarketingCostEntry): A<object> {
  if (!c.jobNumber) return marketingRefuse("no-job", "a cost names its job");
  return fileWith(env, "cost-entry", c, { client: c.client,
    job: c.jobNumber, by, kind: "cost", ref: c.id,
    what: `Cost of ${c.cost} millionths of a US dollar (${c.provider})` });
}

/** A step record's key parts. */
export type MarketingStepKey = { client: string; job: string; artifact: string;
  kind: "make" | "review" | "sign-off"; role: string; round: number };
type Change = { next: MarketingStepRecord; kind: MarketingJobEventKind;
  ref?: string; what: string } | { refuse: string } | { same: true };

/** Starts a step: its record, and its first event. */
export function marketingStartJobStep(env: Env, k: Key, by: By,
  model: string, orderFileVersion: number):
  A<{ record: MarketingStepRecord }> {
  return env.store.transaction(k.client, (tx) =>
    marketingStartStepIn(tx, env.now, k, by, model, orderFileVersion));
}

/** The same inside a transaction already open, for a caller whose own
 * record must be filed with the step or not at all. */
export async function marketingStartStepIn(tx: MarketingStoreOps,
  now: () => string, k: Key, by: By, model: string,
  orderFileVersion: number): A<{ record: MarketingStepRecord }> {
  const record: MarketingStepRecord = { client: k.client,
    jobNumber: k.job, artifact: k.artifact, role: k.role, kind: k.kind,
    model, orderFileVersion, round: k.round, started: now(), files: [],
    costUsd: 0,
    findings: 0, points: [], returns: 0, decidedBy: null, done: false };
  const made = await tx.create(k.client, "step-record", record);
  if (!made.ok) return made;
  const ev = await appendIn(tx, now, { client: k.client, job: k.job,
    by, kind: "step-started", step: k.artifact,
    what: `${k.role} began ${k.kind}, round ${k.round}` });
  return ev.ok ? marketingOk({ record }) : ev;
}

/** Opens a closed step again for the same round: a change the reviewer
 * sent back is made again and reviewed again. An open step, or one that
 * was approved, is left as it is. */
export function marketingReopenStep(env: Env, k: Key, by: By) {
  return editStep(env, k, by, (r) => {
    if (!r.done || r.verdict === "approved") {
      return { refuse: "that step is not waiting to be done again" };
    }
    const { verdict: _v, finished: _f, ...rest } = r;
    return { next: { ...rest, done: false, returns: r.returns + 1 },
      kind: "step-started", what: `${r.role} began ${r.kind} again` };
  });
}

function editStep(env: Env, k: Key, by: By,
  change: (r: MarketingStepRecord, tx: MarketingStoreOps) =>
    Change | Promise<Change>):
  A<{ record: MarketingStepRecord }> {
  return env.store.transaction(k.client, async (tx) => {
    const key = marketingStepRecordKey({ jobNumber: k.job, ...k });
    const got = await tx.get(k.client, "step-record", key);
    if (!got.ok) return got;
    const c = await change(got.record, tx);
    if ("refuse" in c) return marketingRefuse("refused", c.refuse);
    if ("same" in c) return marketingOk({ record: got.record });
    const put = await tx.replace(k.client, "step-record", c.next,
      got.version);
    if (!put.ok) return put;
    const ev = await appendIn(tx, env.now, { client: k.client,
      job: k.job, by, kind: c.kind, step: k.artifact,
      ...(c.ref ? { ref: c.ref } : {}), what: c.what });
    return ev.ok ? marketingOk({ record: c.next }) : ev;
  });
}

const point = (r: MarketingStepRecord, id: string) =>
  r.points.find((p) => p.id === id);
const swap = (r: MarketingStepRecord, p: MarketingStepPoint) =>
  ({ ...r, points: r.points.map((x) => (x.id === p.id ? p : x)) });

/** A reviewer raises a point. */
export function marketingRaisePoint(env: Env, k: Key, by: By,
  p: Omit<MarketingStepPoint, "status" | "answer" | "closedBy"
    | "closedHow">) {
  return editStep(env, k, by, (r) => point(r, p.id)
    ? { refuse: "that point exists" }
    : { next: { ...r, findings: r.findings + 1,
      points: [...r.points, { ...p, status: "open" as const }] },
    kind: "point-raised", ref: p.id,
    what: `${p.id}: ${marketingPointWords(p)}` });
}

/** The maker answers a point with a fix or a reason. */
export function marketingAnswerPoint(env: Env, k: Key, by: By,
  id: string, answer: string) {
  return editStep(env, k, by, (r) => {
    const p = point(r, id);
    return !p || p.status === "closed" ? { refuse: "no open point" }
      : { next: swap(r, { ...p, answer }), kind: "point-answered",
        ref: id, what: `${id}: ${answer}` };
  });
}

/** The reviewer closes a point; a blocker needs an answer first. */
export function marketingClosePoint(env: Env, k: Key, by: By,
  id: string, how: "fixed" | "answered" | "withdrawn") {
  return editStep(env, k, by, (r) => {
    const p = point(r, id);
    if (!p || p.status === "closed") return { refuse: "no open point" };
    if (p.kind === "blocking" && !p.answer && how !== "withdrawn") {
      return { refuse: "a blocking point is answered before it closes" };
    }
    return { next: swap(r, { ...p, status: "closed", closedBy: by.id,
      closedHow: how }), kind: "point-closed", ref: id,
    what: `${id} closed (${how})` };
  });
}

/** Closes a step: only when no blocking point is open. The website
 * launch also needs the site live on the client's domain (LEDGER 4lo). */
export function marketingCloseStep(env: Env, k: Key, by: By,
  verdict: "approved" | "changes-asked" | "rejected") {
  return editStep(env, k, by, async (r, tx) => {
    if (by.kind !== "agent" || by.id !== r.role) {
      return { refuse: `that step waits for the ${r.role}` };
    }
    // a repeat is answered as it was; a closed step keeps its verdict
    if (r.done) return r.verdict === verdict ? { same: true }
      : { refuse: `that step is closed: ${r.verdict}` };
    if (r.points.some((p) => p.kind === "blocking"
      && p.status !== "closed")) {
      return { refuse: "a blocking point is open" };
    }
    if (k.artifact === "website-launch" && verdict === "approved") {
      const talks = await marketingTalkHold(tx, k.client, k.job);
      if (talks !== null) return { refuse: talks };
      const p = await marketingLaunchProblems(tx, k.client, k.job,
        { stands: await env.stands?.(k.client, k.job) });
      if (p.length) return { refuse: `not live: ${p.join("; ")}` };
    }
    return { next: { ...r, done: true, verdict, finished: env.now() },
      kind: "step-closed", what: `Step closed: ${verdict}` };
  });
}

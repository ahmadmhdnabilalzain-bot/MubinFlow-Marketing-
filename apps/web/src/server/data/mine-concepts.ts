// The concept previews of an order and the client's own pick (LEDGER
// 4qp, 4qu): read from the job's stored documents; the pick is filed
// as a record with the actor `client`, and as the showing every pick
// keeps (4nz). The Identity port decides who may read (the client's
// owner or member) and who may pick (the client's owner only).
import {
  marketingKeepShownOptions, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { MarketingConceptPick } from "@payroll/contract";
import type { Seat } from "../seat";
import {
  orderWithPick, pickProblem, shownOf, splitHeadline,
} from "../../lib/concept-rules";
import { jobsOf } from "./mine-api";
import { no, seatFor, yes, type Result } from "./common";

const OWN = ["client-owner", "client-member"] as const;
const STEP = "website-concept-pictures";

type Preview = { concept: string; headline: string; image?: string;
  outcome: string };
export type ConceptsView = { order: string; job: string | null;
  concepts: { id: string; headline: { en: string; ar: string };
    image: string }[];
  pick: { concept: string; comments: string; at: string;
    by: string } | null };

type Doc = { jobNumber?: string; envelope: { artifact: string;
  version: number }; body: Record<string, unknown> };

/** The newest stored document of an artifact on a job. */
async function latest(s: MarketingStoreOps, client: string, job: string,
  artifact: string): Promise<Doc | null> {
  const l = await s.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === artifact);
  if (!l.ok) return null;
  const docs = l.records.map((r) => r.record as Doc);
  return docs.sort((a, b) => b.envelope.version
    - a.envelope.version)[0] ?? null;
}

/** The job that is this order, among the seat's own client's jobs. */
async function jobOfOrder(seat: Seat, client: string, order: string) {
  const j = await jobsOf(seat, client);
  return j.ok ? j.value.find((x) => x.order === order)?.number ?? null
    : null;
}

/** What the client may be shown for a job: passed previews only. */
async function previewsOf(s: MarketingStoreOps, client: string,
  job: string): Promise<Preview[]> {
  const pre = await latest(s, client, job, "concept-preview");
  const rows = pre?.body["previews"];
  const list = Array.isArray(rows) ? rows as Preview[] : [];
  const pics = await latest(s, client, job, STEP);
  const short = pics?.body["shortlist"];
  return shownOf(list, Array.isArray(short) ? short as string[] : null);
}

async function pickOf(s: MarketingStoreOps, client: string, job: string) {
  const g = await s.get(client, "concept-pick", job);
  return g.ok ? g.record : null;
}

/** The previews of one order, with the pick if it was made. */
export async function conceptsOf(seat: Seat, client: string,
  order: string): Promise<Result<ConceptsView>> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return k;
  const job = await jobOfOrder(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const s = k.value.ports.store;
  const [shown, p] = await Promise.all([previewsOf(s, client, job),
    pickOf(s, client, job)]);
  return yes({ order, job, pick: p ? { concept: p.pick,
    comments: p.comments, at: p.at, by: p.by.name } : null,
  concepts: shown.map((r) => ({ id: r.concept,
    headline: splitHeadline(r.headline),
    image: `/client/job/${job}/concepts/image/${r.concept}` })) });
}

/** The bytes of one passed preview, for the signed-in client only. */
export async function conceptImage(seat: Seat, client: string,
  job: string, concept: string): Promise<Uint8Array | null> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return null;
  const s = k.value.ports.store;
  const row = (await previewsOf(s, client, job))
    .find((r) => r.concept === concept);
  if (!row?.image) return null;
  const f = await k.value.ports.files.read(client, row.image);
  return f.ok ? f.bytes : null;
}

/** Files the client's own pick: one per job, never changed. */
export async function pickConcept(seat: Seat, client: string,
  order: string, i: { concept: string; comments: string }):
Promise<Result<true>> {
  const k = await seatFor(seat, client, ["client-owner"]);
  if (!k.ok) return k;
  const job = await jobOfOrder(seat, client, order);
  if (!job) return no("not-found", "there is no such order");
  const s = k.value.ports.store;
  const shown = (await previewsOf(s, client, job)).map((r) => r.concept);
  const bad = pickProblem(i.concept, shown);
  if (bad) return no(bad.code, bad.message);
  if (await pickOf(s, client, job)) {
    return no("already-picked", "a concept was already picked");
  }
  const at = (await k.value.ports.clock.now());
  if (!at.ok) return no("unavailable", "no clock");
  const rec: MarketingConceptPick = { client, jobNumber: job,
    pick: i.concept, order: orderWithPick(i.concept, shown),
    comments: i.comments.trim().slice(0, 600),
    by: { name: seat.signer.name, role: "client" }, at: at.instant };
  const w = await s.create(client, "concept-pick", rec);
  if (!w.ok) return no(w.code === "exists" ? "already-picked" : w.code,
    w.message);
  const kept = await marketingKeepShownOptions(s, client, { order,
    step: STEP, shown, picked: i.concept }, at.instant);
  return kept.ok ? yes(true as const) : no(kept.code, kept.message);
}

/** The order a job of the seat's own client is, for the job's page. */
export async function orderOfJob(seat: Seat, client: string,
  job: string): Promise<string | null> {
  const j = await jobsOf(seat, client);
  return j.ok ? j.value.find((x) => x.number === job)?.order ?? null
    : null;
}

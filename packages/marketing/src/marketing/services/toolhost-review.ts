// A review decision on a design or a video deliverable names, by the
// hash of the final file, the viewer's report on it, and does not type
// the viewer's words. The check runs inside the submit's transaction:
// the hash is that of the latest final of the piece, the analysis
// stored for that file holds a viewer report, `none` is refused when a
// final exists, and the platform expert read is by the right person.
import { marketingPostWork, type MarketingWork } from "./piece-work";
import { marketingClientOrders, marketingSameOrder } from "./order-of";
import {
  MARKETING_ATTENTION_QUESTIONS, type MarketingArtifactSubmitInput,
} from "@payroll/contract";
import {
  marketingAttentionHolds, marketingViewerFinds,
} from "@payroll/engine/marketing";
import { marketingViewerFloorOf } from "./viewer-floor";
import {
  marketingFilmRefused, marketingFilmWatched, marketingIsFile,
  marketingSentWatched,
} from "./film-watch-record";
import { marketingPieceIdFor, marketingSlotKey } from "./piece-id";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import { marketingFinalsOf } from "./toolhost-render-ledger";
import { marketingHashOfFile } from "./toolhost-render-final";
import type { MarketingToolEnv } from "./toolhost-types";

const REVIEWED = ["design-deliverable", "video-deliverable"];
const no = (m: string) => marketingRefuse("not-rendered", m);
const bad = (m: string) => marketingRefuse("bad-input", m);
type Refusal = ReturnType<typeof no> | ReturnType<typeof bad>;
type Body = {
  attentionReview?: {
    viewer?: { report?: string; none?: string };
    platformExpertRead?: { by?: string; ownRead?: boolean };
  };
};

async function viewerOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  piece: string, named: string | undefined):
  Promise<Refusal | null> {
  const f = await marketingFinalsOf(env, piece, tx);
  if (!f.ok) return no(f.message);
  if (f.flying) {
    return no("a newer final of this piece is still being rendered: "
      + "wait for it, then name its report");
  }
  const file = f.jobs[0]?.result;
  if (!file) {
    return named === undefined ? null : no("the piece has no final render: "
      + "the viewer is `none` with the reason, not a report");
  }
  if (named === undefined) {
    return no("a final of this piece exists: the viewer is "
      + "`{report: <hash of the latest final>}`, not `none`");
  }
  const hash = await marketingHashOfFile(env, file);
  if (hash !== named) {
    return no("the report named is not that of the latest final of this "
      + "piece: name the hash of the final the last render returned");
  }
  const l = await tx.list(env.run.client, "analysis",
    (a) => a.file === file);
  const a = l.ok ? l.records[0]?.record : undefined;
  if (a?.parts.viewerReport.status !== "present") {
    return no("the analysis of the latest final holds no viewer report: "
      + "render the final again so that the viewer is asked");
  }
  return null;
}

async function madeBySocial(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput): Promise<boolean> {
  const l = await tx.list(env.run.client, "document", (d) =>
    d.envelope.author === "social-media-manager"
    && i.document.envelope.builtFrom.some((b) =>
      b.artifact === d.envelope.artifact && b.version === d.envelope.version));
  return l.ok && l.records.length > 0;
}

async function platformOf(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput, body: Body): Promise<Refusal | null> {
  const read = body.attentionReview?.platformExpertRead;
  const own = await madeBySocial(env, tx, i);
  if (own && !(read?.by === "creative-director" && read.ownRead === true)) {
    return bad("the social media manager made this document: the "
      + "platform expert read is the creative director's, marked own read");
  }
  return !own && read?.by !== "social-media-manager"
    ? bad("the platform expert read is the social media manager's, "
      + "unless the social media manager made the document") : null;
}

/** Refuses a review decision whose viewer or platform read does not
 * stand, for a design or a video deliverable. Other reviews pass. */
export async function marketingReviewCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput):
  Promise<Refusal | null> {
  const e = i.document.envelope;
  if (e.artifact !== "review-decision") return null;
  const body = i.document.body as Body;
  const piece = env.run.step.key ?? env.run.task.key;
  const seen = e.builtFrom.some((b) => REVIEWED.includes(b.artifact));
  const v = body.attentionReview?.viewer;
  const bySide = !seen || piece === undefined ? null
    : await viewerOf(env, tx, piece, v?.report);
  return bySide ?? await platformOf(env, tx, i, body);
}

type Item = { type: string; id: string } | undefined;
type Reads = Pick<MarketingStoreOps, "get" | "list">;
type Said = { question: string; result: string; problemFound?: boolean;
  confidence?: number; answerData?: string; reasonData?: string };
type Seen = { file: string; answers: readonly Said[] | undefined };

/** The latest final of the piece an item names, and what the viewer
 * said of it: null when the piece has no final, or the item is no
 * piece; `unreadable` when the store would not say. */
async function seenOf(r: Reads, client: string, item: Item,
  work?: MarketingWork):
  Promise<Seen | null | "unreadable"> {
  if (item === undefined) return null;
  const id = item.type === "piece" ? item.id
    : item.type === "calendar-slot"
      ? await marketingPieceIdFor(r as MarketingStoreOps, client, item.id,
        "content-calendar", work).catch(() => null) : undefined;
  if (id === null) return "unreadable";
  if (id === undefined) return null;
  const jobs = await r.list(client, "media-job", (j) => j.piece === id
    && j.stepId.startsWith("render-final-") && j.state === "succeeded");
  if (!jobs.ok) return "unreadable";
  const nth = (s: string) => Number(s.split("-")[2]);
  const top = jobs.records.map((x) => x.record)
    .sort((a, b) => nth(b.stepId) - nth(a.stepId))[0];
  if (top?.result === undefined) return null;
  const an = await r.list(client, "analysis",
    (a) => a.file === top.result);
  const v = an.ok ? an.records[0]?.record.parts.viewerReport : undefined;
  return { file: top.result, answers: v?.status === "present"
    ? v.report.answers : undefined };
}

const FILM = /\.(mp4|mov|webm)$/i;

/** What the viewer said of exactly this file; undefined: no report. */
async function answersOf(r: Reads, client: string, file: string) {
  const an = await r.list(client, "analysis",
    (a) => marketingIsFile(a.file, file));
  const top = an.ok ? an.records.map((x) => x.record).sort((a, b) =>
    b.analysedAt.localeCompare(a.analysedAt))[0] : undefined;
  const v = top?.parts.viewerReport;
  return v?.status === "present" ? v.report.answers : undefined;
}

/** A problem, a doubt below the floor or no report. */
function doubted(answers: readonly Said[] | undefined, floor: number) {
  return marketingAttentionHolds(answers, MARKETING_ATTENTION_QUESTIONS,
    floor).length > 0 || marketingViewerFinds(answers, floor).length > 0;
}

/** Of the films meant, those nothing has passed: no clean viewer report
 * of those bytes and no watch of them. Both roads that send use it. */
async function unpassed(r: Reads, client: string, piece: string,
  films: readonly string[], work: MarketingWork) {
  const floor = await marketingViewerFloorOf(r, client);
  const out: string[] = [];
  for (const file of films) {
    if (await marketingFilmRefused(r, client, file)
      || !await marketingFilmWatched(r, client, piece, file, work)
      && doubted(await answersOf(r, client, file), floor)) out.push(file);
  }
  return out;
}

/** Of the films sent from elsewhere, by SHA-256, those our team turned
 * down, and those with no clean viewer report and no watch of exactly
 * those bytes. `signed`: the client's own yes covers these bytes. */
export async function marketingUnpassedSent(r: Reads, client: string,
  shas: readonly string[], signed = false): Promise<string[]> {
  const floor = await marketingViewerFloorOf(r, client);
  const out: string[] = [];
  for (const sha of shas) {
    if (await marketingFilmRefused(r, client, sha)
      || !signed && !await marketingSentWatched(r, client, sha)
      && doubted(await answersOf(r, client, sha), floor)) out.push(sha);
  }
  return out;
}

/** The films a service film's post sends that nothing has passed. Null
 * where the post is not a service film's; "unreadable" where unknown. */
export async function marketingUnpassedFilms(r: Reads, client: string,
  post: string, piece: string):
  Promise<string[] | "unreadable" | null> {
  const got = await r.get(client, "post", post);
  if (!got.ok) return got.code === "not-found" ? null : "unreadable";
  const films = got.record.media.filter((f) => FILM.test(f));
  if (films.length === 0 || !got.record.builtFrom.some((b) =>
    b.artifact === "video-deliverable")) return null;
  return unpassed(r, client, piece, films,
    await marketingPostWork(r, client, got.record, piece));
}

/** Whether the viewer's report on the latest final of the piece an
 * item names holds it for a person: a problem found or a confidence
 * below the floor on any question, one of the three attention
 * questions called not applicable or not answered, or a final whose
 * report is missing. A piece with no final rendered has nothing to
 * hold. Read from the stored jobs and analysis alone: what a signer
 * wrote of the viewer never lifts it, and a later final with a clear
 * report replaces it. Where `sent` names what goes out (a service
 * film's post, or the SHA-256 of each film sent from elsewhere), those
 * exact files are judged instead: a newer render answers for neither. */
export async function marketingAttentionHoldOf(r: Reads, client: string,
  item: Item, sent?: string | readonly string[],
  work?: MarketingWork): Promise<boolean> {
  const slot = item?.type === "calendar-slot" ? item.id : undefined;
  if (typeof sent === "string" && slot !== undefined) {
    const left = await marketingUnpassedFilms(r, client, sent, slot);
    if (left !== null) return left === "unreadable" || left.length > 0;
  }
  // the files sent are the test, never whether a render job exists
  if (Array.isArray(sent) && sent.length > 0) {
    return (await marketingUnpassedSent(r, client, sent)).length > 0;
  }
  let of = work;
  if (slot !== undefined && typeof sent === "string" && !work?.jobNumber) {
    const post = await r.get(client, "post", sent);
    if (post.ok) of = await marketingPostWork(r, client, post.record, slot);
  }
  const seen = await seenOf(r, client, item, of);
  if (seen === null) return false;
  if (seen === "unreadable") return true;
  if (slot !== undefined
    && await marketingFilmWatched(r, client, slot, seen.file, of)) {
    return false;
  }
  return doubted(seen.answers,
    await marketingViewerFloorOf(r, client));
}

/** What the person who decides is shown: what the viewer said of each
 * attention question on the latest final, and the signer's stance and
 * reason on each, from the latest review decision of the piece. */
export async function marketingAttentionShown(r: Reads, client: string,
  item: Item, work?: MarketingWork) {
  const seen = await seenOf(r, client, item, work);
  if (seen === null || seen === "unreadable") return null;
  const mine = (q: string) => MARKETING_ATTENTION_QUESTIONS
    .includes(q as never);
  const key = item?.type === "calendar-slot"
    ? marketingSlotKey(item.id) : item?.id;
  const docs = await r.list(client, "document", (d) =>
    d.envelope.artifact === "review-decision" && d.key === key);
  const of = work ?? {};
  const orders = await marketingClientOrders(r, client);
  const top = docs.ok ? docs.records.map((x) => x.record)
    .filter((d) => marketingSameOrder(d, of, orders) === "yes")
    .sort((a, b) => b.envelope.version - a.envelope.version)[0]
    : undefined;
  const rows = (top?.body as { attentionReview?: { onViewer?: unknown } })
    ?.attentionReview?.onViewer;
  return { file: seen.file,
    viewerSaid: seen.answers === undefined ? "no report"
      : seen.answers.filter((x) => mine(x.question)),
    signer: top === undefined ? null : { reviewDecisionVersion:
      top.envelope.version, onViewer: Array.isArray(rows) ? rows : [] } };
}

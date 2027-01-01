// Our team's answer on a film nobody watched. "Goes on" lets the post
// follow the client's ordinary road; watched after its date it expires
// unsent. "Not good" takes the post off the client's screen and sends
// the film back to its maker, once, with the team's words. The record,
// the action and the document move in one transaction.
import { marketingMine } from "./piece-work";
import type { MarketingWork } from "./order-of";
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAction } from "@payroll/contract";
import {
  marketingFilmVersion, marketingFilmWatchKey, type MarketingFilmWatch,
} from "./film-watch-record";
import { marketingSlotKey } from "./piece-id";
import { marketingHeldAlarm } from "./talks-held";
import { marketingReturnPostDocument } from "./queue-document";
import { marketingUnsentRow } from "./worker-finish";
import {
  marketingOk, marketingRefuse, type MarketingPorts,
  type MarketingStore, type MarketingStoreOps,
} from "../ports";

type Ports = Pick<MarketingPorts, "store" | "clock" | "notify">;
export type MarketingFilmAnswer = { action: string; version: number;
  file: string; verdict: "goes-on" | "not-good"; words?: string;
  by: { userId: string; name: string } };
export type MarketingFilmDone = "ok" | "moved" | "no-words" | "failed";

const WAITS = ["held", "stored", "awaiting-holder"];

/** A post whose time ran out with nobody answering: its film can still
 * be answered, and is not sent. */
export const marketingFilmLapsed = (a: MarketingAction) =>
  a.state === "cancelled"
  && (a.answerData as { code?: unknown } | null)?.code === "expired";

/** The action and the film it would send, where both still stand as the
 * page showed them. */
async function standing(tx: MarketingStoreOps, client: string,
  p: MarketingFilmAnswer) {
  const a = await tx.get(client, "action", p.action);
  if (!a.ok || a.record.allowedBy.by !== "awaiting" || !a.record.item
    || !(WAITS.includes(a.record.state)
      || marketingFilmLapsed(a.record))) return null;
  const post = await tx.get(client, "post", a.record.payload.ref);
  const film = post.ok ? post.record.builtFrom.find((b) =>
    b.artifact === "video-deliverable") : undefined;
  if (!post.ok || film?.version !== p.version
    || !post.record.media.includes(p.file)) return null;
  const piece = marketingSlotKey(a.record.item.id);
  const work = { jobNumber: a.record.jobNumber };
  return await marketingFilmVersion(tx, client, piece, work) === p.version
    ? { action: a.record, at: a.version, piece, work } : null;
}

type Stood = NonNullable<Awaited<ReturnType<typeof standing>>>;

/** Takes the post off the road, its entry owed to the next run. */
async function cancel(tx: MarketingStoreOps, client: string, s: Stood,
  at: string, outcome: string, code: string) {
  const w = await tx.replace(client, "action", { ...s.action,
    state: "cancelled",
    answerData: { at, outcome, code, auditOwed: true } }, s.at);
  return w.ok;
}

/** True where this film has already had its one round. */
async function hadRound(tx: MarketingStoreOps, client: string,
  piece: string, work: MarketingWork) {
  const l = await tx.list(client, "film-watch", (w) =>
    w.piece === piece && w.sentBack === true);
  if (!l.ok) return true;
  for (const w of l.records) {
    const job = await workOf(tx, client, w.record.action);
    const mine = await marketingMine(tx, client, piece, [job], work);
    if (mine.length > 0) return true;
  }
  return false;
}

/** The order a watched film's post was of. */
async function workOf(tx: MarketingStoreOps, client: string,
  action: string): Promise<MarketingWork> {
  const a = await tx.get(client, "action", action);
  return { jobNumber: a.ok ? a.record.jobNumber : undefined };
}

async function toMaker(tx: MarketingStoreOps, client: string,
  p: MarketingFilmAnswer, piece: string, today: string,
  work: MarketingWork) {
  const l = await tx.list(client, "document", (d) =>
    d.envelope.artifact === "video-deliverable"
    && d.envelope.version === p.version
    && marketingSlotKey(d.key ?? "") === piece);
  const key = l.ok ? (await marketingMine(tx, client, piece,
    l.records.map((r) => r.record), work))[0]?.key : undefined;
  if (key === undefined) return false;
  const r = await marketingReturnPostDocument(tx, { client, today,
    signer: { ...p.by, role: "operator" }, artifact: "video-deliverable",
    version: p.version, key, proof: "watched by our team",
    jobNumber: work.jobNumber });
  return r.ok;
}

async function record(tx: MarketingStoreOps, client: string,
  p: MarketingFilmAnswer, now: string, today: string) {
  const s = await standing(tx, client, p);
  if (!s) return marketingRefuse("moved", "it moved on");
  const bad = p.verdict === "not-good";
  const sentBack = bad && !await hadRound(tx, client, s.piece, s.work);
  const gone = marketingFilmLapsed(s.action);
  const late = !bad && (gone
    || Date.parse(now) > Date.parse(s.action.dueAt));
  const w: MarketingFilmWatch = { client, piece: s.piece,
    version: p.version, file: p.file, verdict: p.verdict,
    action: p.action, by: p.by, at: now,
    ...(bad ? { words: p.words!.trim() } : {}),
    ...(late ? { late: true as const } : {}),
    ...(sentBack ? { sentBack: true as const } : {}) };
  const made = await tx.create(client, "film-watch", w);
  if (!made.ok) {
    return marketingRefuse(made.code === "exists" ? "moved" : "failed",
      made.message);
  }
  const off = gone || (bad
    ? await cancel(tx, client, s, now, "refused", "film-not-good")
    : !late || await cancel(tx, client, s, now, "expired", "expired"));
  const back = !bad ? true : sentBack
    ? await toMaker(tx, client, p, s.piece, today, s.work)
    : await marketingFilmRow(tx, client, w, rowSubject(w), now);
  return off && back ? marketingOk({ piece: s.piece })
    : marketingRefuse("failed", "a write was refused");
}

const rowSubject = (w: { action: string; version: number }) =>
  `film ${w.action} v${w.version}`;

/** A film turned down again has had its round: one open row, answered
 * like every paid row. The team's words stand on it for the team. */
async function marketingFilmRow(tx: MarketingStoreOps, client: string,
  w: { words?: string | undefined }, subject: string, at: string,
  order?: string): Promise<boolean> {
  if (!await marketingHeldAlarm(tx as MarketingStore, client, subject,
    "a film of yours", "Our team turned this film down again. It is held. "
    + "Only goOn: true buys exactly one more round; settled leaves the "
    + "piece out; stop keeps it held.", at, "run",
    // a social order's film names its order, so an answer wakes it; a
    // monthly film is of no order
    HELD_TO, undefined, undefined, undefined, order)) return false;
  const got = await tx.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) return false;
  const put = await tx.replace(client, "alarm",
    { ...got.record, words: w.words }, got.version);
  return put.ok;
}

/** A row answered goOn sends its film to the maker once more, and closes
 * in the same step. */
export async function marketingFilmRounds(ports: Ports, client: string):
  Promise<void> {
  const rows = await ports.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith("film ")
    && a.closedAt === undefined && (a.goOns ?? 0) > 0);
  if (!rows.ok || rows.records.length === 0) return;
  const day = await ports.clock.localDate();
  const now = await ports.clock.now();
  if (!day.ok || !now.ok) return;
  for (const { record } of rows.records) {
    await ports.store.transaction(client, async (tx) => {
      const got = await tx.get(client, "alarm",
        `talk-held/${record.subject}`);
      const l = await tx.list(client, "film-watch", (w) =>
        rowSubject(w) === record.subject);
      const w = l.ok ? l.records[0]?.record : undefined;
      if (!got.ok || got.record.closedAt !== undefined || !w) {
        return marketingOk();
      }
      // already with its maker: the row only has to close
      const work = await workOf(tx, client, w.action);
      const there = await marketingFilmVersion(tx, client, w.piece, work);
      if (there === "unread") {
        return marketingRefuse("failed", "the film cannot be read");
      }
      if (there === w.version && !await toMaker(tx, client,
        { ...w, words: w.words! }, w.piece, day.date, work)) {
        return marketingRefuse("failed", "it could not be sent back");
      }
      const put = await tx.replace(client, "alarm", { ...got.record,
        closedAt: now.instant, closedWhy: "sent back once more" },
      got.version);
      return put.ok ? marketingOk() : marketingRefuse("failed", put.message);
    });
  }
}

/** The client notice and the row of a film watched after its date. The
 * row is written last: where it stands, both are done. */
export async function marketingFilmExpired(ports: Ports, client: string,
  w: MarketingFilmWatch): Promise<void> {
  if (!w.late) return;
  const had = await ports.store.get(client, "alarm",
    `talk-held/send ${w.action}`);
  if (had.ok) return;
  const sw = await ports.store.get(client, "switch", client);
  // keyed, so that a cut before the row never tells them twice
  const told = sw.ok ? await ports.notify.put(client, { to: { kind: "user",
    userId: sw.record.changedBy.userId, role: "client-owner" },
  kind: "to-read", refersTo: [w.action, "expired"],
  idempotencyKey: `film-expired-${w.action}` }) : { ok: false };
  if (!told.ok) return;
  const a = { id: w.action, client } as MarketingAction;
  await marketingUnsentRow(ports.store, a, "expired", w.at);
}

/** One answer of our team; a second, or one on a page that moved, does
 * nothing. The caller has checked that a team seat asks. */
export async function marketingAnswerFilm(ports: Ports, client: string,
  p: MarketingFilmAnswer): Promise<MarketingFilmDone> {
  if (p.verdict === "not-good" && !p.words?.trim()) return "no-words";
  const now = await ports.clock.now();
  const day = await ports.clock.localDate();
  if (!now.ok || !day.ok) return "failed";
  const r = await ports.store.transaction<{ piece: string }>(client,
    (tx) => record(tx, client, p, now.instant, day.date));
  if (!r.ok) return r.code === "moved" ? "moved" : "failed";
  const kept = await ports.store.get(client, "film-watch",
    marketingFilmWatchKey({ piece: r.piece,
      version: p.version, file: p.file }));
  if (kept.ok) await marketingFilmExpired(ports, client, kept.record);
  return "ok";
}

/** The client's own yes counts as watched: kept, so that it stands if
 * that yes is later taken back. */
export async function marketingFilmSeenByClient(store: MarketingStoreOps,
  client: string, w: { action: string; piece: string; version: number;
    file: string; at: string }): Promise<void> {
  await store.create(client, "film-watch", { client, ...w,
    piece: marketingSlotKey(w.piece), verdict: "goes-on",
    by: { userId: "client", name: "The client's yes" } });
}

type Back = { notes: readonly string[] };

/** The team's words for the maker of the version they turned down: they
 * reach that run and nobody outside the agency. */
export async function marketingFilmWords<B extends Back>(
  tx: MarketingStoreOps, client: string, s: { kind: string;
    artifact: string; version: number; key?: string | undefined },
  back: B | undefined, work: MarketingWork = {}): Promise<B | undefined> {
  if (!back || s.kind !== "submit" || s.artifact !== "video-deliverable"
    || s.key === undefined) return back;
  const key = marketingSlotKey(s.key);
  // the first round, and any bought after it
  const l = await tx.list(client, "film-watch", (w) =>
    w.verdict === "not-good" && w.version === s.version && w.piece === key);
  if (!l.ok) throw new Error(`film-watch: ${l.message}`);
  const said: string[] = [];
  for (const { record } of l.records) {
    const of = await workOf(tx, client, record.action);
    if ((await marketingMine(tx, client, key, [of], work)).length === 0) {
      continue;
    }
    said.push(`our team watched the film and said: ${record.words}`);
  }
  return said.length === 0 ? back
    : { ...back, notes: [...back.notes, ...said] };
}

/** A film of a social order, named by its bytes. Its record is the one
 * place it is passed from: a second answer finds it there. */
export type MarketingOrderFilm = { order: string; piece: string;
  sha: string };

export async function marketingAnswerOrderFilm(ports: Ports,
  client: string, f: MarketingOrderFilm, verdict: "goes-on" | "not-good",
  by: { userId: string; name: string }, words?: string):
  Promise<MarketingFilmDone> {
  if (verdict === "not-good" && !words?.trim()) return "no-words";
  const now = await ports.clock.now();
  if (!now.ok) return "failed";
  const made = await ports.store.create(client, "film-watch", { client,
    piece: marketingSlotKey(`${f.order}-${f.piece}`), version: 1,
    file: f.sha, verdict, action: `${f.order}/${f.piece}`, by,
    at: now.instant,
    ...(verdict === "not-good" ? { words: words!.trim() } : {}) });
  return made.ok ? "ok" : made.code === "exists" ? "moved" : "failed";
}

/** The row of a social order's film that its maker cannot be given by
 * itself. Its goOn buys one more round, as on any film row. */
export const marketingOrderFilmSubject = (order: string, piece: string) =>
  `film order ${order}/${piece}`;

export async function marketingOrderFilmRow(store: MarketingStoreOps,
  client: string, order: string, piece: string, words: string,
  at: string): Promise<void> {
  const subject = marketingOrderFilmSubject(order, piece);
  const had = await store.get(client, "alarm", `talk-held/${subject}`);
  if (had.ok) return;
  if (!await marketingFilmRow(store, client, { words }, subject, at,
    order)) {
    throw new Error("the account manager could not be told");
  }
}

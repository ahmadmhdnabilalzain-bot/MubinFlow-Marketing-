// The team's queue, as people read and work it. The jobs put matters on
// `senior-queue`; what a person does about one is kept apart, in
// `senior-queue-work`, so a job that writes its matter again never
// writes over who has it. Taking and finishing are one compare-and-set
// each: of two people at once, one gets it and the other is told.
import { tooLong } from "../../client-api/src/limits";
import {
  CLOSES_ITSELF, type ServiceRecords,
} from "@payroll/marketing-worker-service";

export const TEAM_QUEUE = "senior-queue";
export const TEAM_WORK = "senior-queue-work";

/** A matter as a job filed it. */
export type QueueSource = { client: string; order?: string;
  piece?: string; seat?: string; kind: string; status?: string;
  reasons?: string[]; at: string;
  /** A film nobody watched: the asking, its version and its file. */
  version?: number; file?: string;
  /** A social order's film: `order` is the content order. */
  film?: { name: string; sha: string };
  /** Turned down: it waits for a new film and takes no answer. */
  turned?: boolean };
export type Person = { id: string; name: string; owner?: boolean };
export type WorkEntry = { at: string; by: string; name: string;
  act: "taken" | "given-back" | "done"; note?: string };
type Stamp = { id: string; name: string; at: string };
export type Work = { of: string; takenBy?: Stamp;
  done?: Stamp & { note: string }; log: WorkEntry[] };

export type QueueItem = { id: string; client: string;
  order: string | null; piece: string | null; kind: string;
  at: string; reasons: string[];
  state: "open" | "taken" | "done" | "released";
  takenBy: Stamp | null; done: (Stamp & { note: string }) | null;
  log: WorkEntry[];
  /** Answered by watching it, never by marking it done. */
  film: QueueFilm | null;
  /** A film turned down, waiting for the new one. */
  turned: boolean;
  closesItself: boolean };
export type QueueFilm =
  | { action: string; version: number; file: string }
  | { order: string; piece: string; name: string; sha: string };

export type ActCode = "not-found" | "taken" | "done" | "note-needed"
  | "note-long" | "changed" | "watch-it" | "closes-itself"
  | "answer-row";
export type Act = { ok: true } | { ok: false; code: ActCode };

/** What was done on this filing of the matter. A later filing under
 * the same key starts untaken and keeps the history. */
const current = (w: Work | undefined, of: string): Work =>
  w?.of === of ? w : { of, log: w?.log ?? [] };

const FILM = "film-unwatched";
/** A row of an alarm: it leaves by itself once the row is answered. */
const ROWS = ["row-waits", "reply-waits", "tried-three-times"];
function filmOf(s: QueueSource): QueueFilm | null {
  if (s.kind !== FILM || !s.piece || s.turned) return null;
  if (s.film && s.order) {
    return { order: s.order, piece: s.piece, ...s.film };
  }
  return s.version && s.file
    ? { action: s.piece, version: s.version, file: s.file } : null;
}

function itemOf(id: string, s: QueueSource, kept?: Work): QueueItem {
  const w = current(kept, s.at);
  const state = w.done ? "done"
    : (s.status ?? "open") !== "open" ? "released"
    : w.takenBy ? "taken" : "open";
  return { id, client: s.client, order: s.order ?? null,
    piece: s.piece ?? null, kind: s.kind, at: s.at,
    reasons: s.reasons ?? [], state, takenBy: w.takenBy ?? null,
    done: w.done ?? null, log: w.log, film: filmOf(s),
    turned: s.turned === true, closesItself: CLOSES_ITSELF.has(s.kind) };
}

/** Every matter, the longest waiting first. */
export async function listQueue(records: ServiceRecords):
Promise<QueueItem[]> {
  const [filed, work] = await Promise.all([
    records.list<QueueSource>(TEAM_QUEUE),
    records.list<Work>(TEAM_WORK)]);
  const by = new Map(work.map((w) => [w.key, w.value]));
  return filed.map((f) => itemOf(f.key, f.value, by.get(f.key)))
    .sort((a, b) => a.at.localeCompare(b.at)
      || a.client.localeCompare(b.client));
}

type Change = (w: Work) => Work | ActCode;

/** `seen`: the filing the page showed; absent from a caller with none. */
async function act(records: ServiceRecords, id: string, change: Change,
  seen?: string): Promise<Act> {
  const src = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (!src) return { ok: false, code: "not-found" };
  if (seen !== undefined && seen !== src.at) {
    return { ok: false, code: "changed" };
  }
  if (!records.change) throw new Error("these records cannot be shared");
  let refused: ActCode | null = null;
  await records.change<Work>(TEAM_WORK, id, (held) => {
    // someone has acted on a newer filing than the one read here
    if (held && held.of > src.at) {
      refused = "changed";
      return undefined;
    }
    const w = current(held, src.at);
    const next = w.done || (src.status ?? "open") !== "open"
      ? "done" : change(w);
    refused = typeof next === "string" ? next : null;
    return typeof next === "string" ? undefined : next;
  });
  return refused ? { ok: false, code: refused } : { ok: true };
}

const entry = (who: Person, at: string, what: WorkEntry["act"],
  note?: string): WorkEntry => ({ at, by: who.id, name: who.name,
  act: what, ...(note ? { note } : {}) });
const stamp = (who: Person, at: string): Stamp =>
  ({ id: who.id, name: who.name, at });
const others = (w: Work, who: Person) =>
  w.takenBy !== undefined && w.takenBy.id !== who.id;

export const takeItem = (records: ServiceRecords, id: string,
  who: Person, at: string, seen?: string) => act(records, id, (w) =>
  others(w, who) ? "taken" : w.takenBy ? w
    : { ...w, takenBy: stamp(who, at),
      log: [...w.log, entry(who, at, "taken")] }, seen);

/** By whoever holds it; the owner may free a colleague's. */
export const giveBack = (records: ServiceRecords, id: string,
  who: Person, at: string, seen?: string) => act(records, id, (w) => {
  if (others(w, who) && !who.owner) return "taken";
  if (!w.takenBy) return w;
  const { takenBy: _, ...rest } = w;
  return { ...rest, log: [...w.log, entry(who, at, "given-back")] };
}, seen);

export async function finishItem(records: ServiceRecords, id: string,
  who: Person, note: string, at: string, seen?: string): Promise<Act> {
  const said = note.trim();
  if (!said) return { ok: false, code: "note-needed" };
  if (tooLong(said)) return { ok: false, code: "note-long" };
  const src = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (src?.kind === FILM) return { ok: false, code: "watch-it" };
  if (src && CLOSES_ITSELF.has(src.kind)) {
    return { ok: false, code: "closes-itself" };
  }
  // done here would leave its alarm open and told to nobody again
  if (src && ROWS.includes(src.kind)) {
    return { ok: false, code: "answer-row" };
  }
  return act(records, id, (w) => others(w, who) ? "taken"
    : { ...w, done: { ...stamp(who, at), note: said },
      log: [...w.log, entry(who, at, "done", said)] }, seen);
}

/** Closes a matter its own answer has settled. */
export async function releaseItem(records: ServiceRecords, id: string) {
  const src = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (src?.status === "open") {
    await records.put(TEAM_QUEUE, id, { ...src, status: "released" });
  }
}

/** Says on an open matter what was found, for whoever reads it next. */
export async function sayOnItem(records: ServiceRecords, id: string,
  reason: string) {
  const src = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (src) {
    await records.put(TEAM_QUEUE, id,
      { ...src, turned: true, reasons: [reason] });
  }
}

export type PieceFacts = { kind: string; platform: string; day: string;
  caption: { en: string; ar: string }; check?: string; status?: string };
export type QueueDetail = { item: QueueItem; piece: PieceFacts | null;
  comment: string | null };

/** The matter with what it is about: the piece of a social order, or
 * the words of a comment nobody could read. */
export async function queueDetail(records: ServiceRecords, id: string):
Promise<QueueDetail | null> {
  const src = await records.get<QueueSource>(TEAM_QUEUE, id);
  if (!src) return null;
  const item = itemOf(id, src, await records.get<Work>(TEAM_WORK, id));
  const order = item.order && item.piece ? await records.get<{
    pieces?: (PieceFacts & { id: string })[] }>("social-order",
    `${item.client}/${item.order}`) : undefined;
  const comment = item.kind === "comment-unread" ? await records.get<{
    words?: string }>("client-comments",
    id.replace(/\/unread$/, "")) : undefined;
  return { item, comment: comment?.words ?? null,
    piece: order?.pieces?.find((p) => p.id === item.piece) ?? null };
}

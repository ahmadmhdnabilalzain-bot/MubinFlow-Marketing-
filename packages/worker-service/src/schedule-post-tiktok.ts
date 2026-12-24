// The choices TikTok requires from the client for each post (LEDGER 4rw):
// who can see it, what viewers can do, whether it is commercial content,
// and consent. The client is asked once per account, chooses post by
// post on their own page, and no TikTok post is queued without a choice.
import { withOrderLock } from "./order-lock";
import { scheduleLock } from "./schedule-core";
import {
  TIKTOK_LEVELS, tiktokChoiceFault, type TiktokChoice,
} from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";
import {
  HOUR, POSTS, tell, type ContentPiece, type PostResult, type Run,
} from "./schedule-core";
import { fileMatter } from "./schedule-post-matter";
import * as say from "./schedule-order-texts";

export const ASKS = "tiktok-post-ask";
export const CHOICES = "tiktok-post-choice";

/** One post that needs, or has, the client's choices. */
export type TiktokAsk = { client: string; order: string; piece: string;
  accountId: string; username: string; caption: string; video: boolean;
  publishAt: string;
  /** The piece as it was asked about: a revised one is asked afresh. */
  hash: string; askedAt: string; allowed: { levels: string[]; comment: boolean;
    duet: boolean; stitch: boolean } };
export type SavedChoice = TiktokChoice & { by: string; at: string;
  /** The account no longer offers it. */
  stale?: boolean };

const keyOf = (client: string, order: string, piece: string) =>
  `${client}/${order}/${piece}`;

const choiceKey = (client: string, order: string, piece: string,
  hash: string) => `${keyOf(client, order, piece)}/${hash}`;

export async function choiceOf(records: ServiceRecords, client: string,
  order: string, piece: string, hash: string) {
  const c = await records.get<SavedChoice>(CHOICES,
    choiceKey(client, order, piece, hash));
  return c && !c.stale ? c : undefined;
}

const sent = async (records: ServiceRecords, a: TiktokAsk) =>
  (await records.get<PostResult>(POSTS, keyOf(a.client, a.order, a.piece)))
    ?.state.match(/^(posted|partial)$/) != null;

/** The client's posts still to go out, soonest first, each with its
 * choice once saved. */
export async function waitingPosts(records: ServiceRecords, client: string,
  now: string): Promise<(TiktokAsk & { choice?: SavedChoice })[]> {
  const ahead = (await records.list<TiktokAsk>(ASKS))
    .map((x) => x.value).filter((a) => a.client === client
      && a.publishAt > now)
    .sort((a, b) => a.publishAt.localeCompare(b.publishAt));
  const open: TiktokAsk[] = [];
  for (const a of ahead) if (!await sent(records, a)) open.push(a);
  return Promise.all(open.map(async (a) => {
    const choice = await choiceOf(records, client, a.order, a.piece,
      a.hash);
    return { ...a, ...(choice ? { choice } : {}) };
  }));
}

export type Saved = { ok: true }
  | { ok: false; why: "no-post" | "who" | "commercial" | "consent" };

/** Keeps the client's choices for one post they were asked about. */
export async function saveChoice(records: ServiceRecords, client: string,
  order: string, piece: string, c: TiktokChoice, by: string, at: string):
  Promise<Saved> {
  return withOrderLock(records, scheduleLock(client, order),
    () => keep(records, client, order, piece, c, by, at));
}

async function keep(records: ServiceRecords, client: string,
  order: string, piece: string, c: TiktokChoice, by: string, at: string):
  Promise<Saved> {
  const key = keyOf(client, order, piece);
  const ask = await records.get<TiktokAsk>(ASKS, key);
  if (!ask) return { ok: false, why: "no-post" };
  const why = tiktokChoiceFault(c, ask.allowed.levels);
  if (why) return { ok: false, why };
  const off = (x: "comment" | "duet" | "stitch") =>
    c[x] === true && ask.allowed[x];
  await records.put(CHOICES, choiceKey(client, order, piece, ask.hash), {
    who: c.who, comment: off("comment"),
    duet: off("duet"), stitch: off("stitch"), commercial: c.commercial,
    consent: true, by, at } satisfies SavedChoice);
  return { ok: true };
}

/** What the account allows, read live; all offered when it is not read
 * (the send reads it again and refuses what the account does not allow). */
async function allowedOf(r: Run, accountId: string, video: boolean) {
  const i = await r.p.zernio.tiktokInfo(accountId).catch(() => null);
  return { levels: i?.privacyLevels ?? [...TIKTOK_LEVELS],
    comment: i?.comment ?? true, duet: video && (i?.duet ?? true),
    stitch: video && (i?.stitch ?? true) };
}

/** The account refused a saved choice: what it allows is read again and
 * the client is asked afresh. Left as it is while that cannot be read. */
export async function choiceRefused(e: Run["e"], p: Run["p"], x: {
  client: string; order: string; piece: string; hash: string;
  accountId: string }): Promise<void> {
  const key = keyOf(x.client, x.order, x.piece);
  const ask = await e.records.get<TiktokAsk>(ASKS, key);
  const i = await p.zernio.tiktokInfo(x.accountId).catch(() => null);
  const c = await choiceOf(e.records, x.client, x.order, x.piece, x.hash);
  if (!ask || !i || !c || !tiktokChoiceFault(c, i.privacyLevels)) return;
  await e.records.put(ASKS, key, { ...ask, allowed: {
    levels: i.privacyLevels, comment: i.comment,
    duet: ask.video && i.duet, stitch: ask.video && i.stitch } });
  await e.records.put(CHOICES, choiceKey(x.client, x.order, x.piece,
    x.hash), { ...c, stale: true });
}

const ANSWER_MS = 48 * HOUR;

/** Keeps the post put to the client; true when it is put for the first
 * time, or afresh after a revision. */
async function ask(r: Run, x: ContentPiece) {
  const { accountId, publishAt } = r.s.planned[x.id]!;
  const video = x.media?.[0]?.contentType.startsWith("video/") ?? false;
  const username = r.s.linked.find((a) => a.accountId === accountId)
    ?.username ?? "TikTok";
  const key = keyOf(r.client, r.order, x.id);
  const had = await r.e.records.get<TiktokAsk>(ASKS, key);
  const same = had?.hash === x.fingerprint && had.accountId === accountId;
  const askedAt = same ? had.askedAt : r.at;
  await r.e.records.put(ASKS, key, { client: r.client, order: r.order,
    piece: x.id, accountId, username, caption: x.caption, video, publishAt,
    hash: x.fingerprint, askedAt, allowed: same ? had.allowed
      : await allowedOf(r, accountId, video) } satisfies TiktokAsk);
  if (Date.parse(r.at) - Date.parse(askedAt) >= ANSWER_MS) {
    await fileMatter(r.e, r.client, r.order, x.id,
      "tiktok: the client has not chosen after 48 hours", r.at);
  }
  return same ? null : { accountId, username, mark: `${x.id}:${
    x.fingerprint}` };
}

/** The pieces that may be queued; a TikTok one with no choice is put to
 * the client and held until they have chosen. One message for each batch
 * of new posts on an account. */
export async function askTiktok(r: Run, ready: ContentPiece[]):
  Promise<ContentPiece[]> {
  const out: ContentPiece[] = [];
  const fresh: NonNullable<Awaited<ReturnType<typeof ask>>>[] = [];
  for (const x of ready) {
    if (x.platform !== "tiktok" || await choiceOf(r.e.records, r.client,
      r.order, x.id, x.fingerprint)) {
      out.push(x);
      continue;
    }
    r.s.held[x.id] = ["tiktok-choices-missing"];
    const n = await ask(r, x);
    if (n) fresh.push(n);
  }
  for (const id of new Set(fresh.map((n) => n.accountId))) {
    const mine = fresh.filter((n) => n.accountId === id);
    await tell(r, `tiktok-ask/${id}/${mine.map((n) => n.mark).join("+")}`,
      say.tiktokChoices(mine[0]!.username));
  }
  return out;
}

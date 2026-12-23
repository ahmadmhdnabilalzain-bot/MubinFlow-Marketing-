// The choices TikTok requires from the client for each post (LEDGER 4rw):
// who can see it, what viewers can do, whether it is commercial content,
// and consent. The client is asked once per account, chooses post by
// post on their own page, and no TikTok post is queued without a choice.
import {
  TIKTOK_LEVELS, tiktokChoiceFault, type TiktokChoice,
} from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";
import {
  POSTS, tell, type ContentPiece, type PostResult, type Run,
} from "./schedule-core";
import * as say from "./schedule-order-texts";

export const ASKS = "tiktok-post-ask";
export const CHOICES = "tiktok-post-choice";

/** One post that needs, or has, the client's choices. */
export type TiktokAsk = { client: string; order: string; piece: string;
  accountId: string; username: string; caption: string; video: boolean;
  publishAt: string; allowed: { levels: string[]; comment: boolean;
    duet: boolean; stitch: boolean } };
export type SavedChoice = TiktokChoice & { by: string; at: string };

const keyOf = (client: string, order: string, piece: string) =>
  `${client}/${order}/${piece}`;

export const choiceOf = (records: ServiceRecords, client: string,
  order: string, piece: string) => records.get<SavedChoice>(CHOICES,
  keyOf(client, order, piece));

const sent = async (records: ServiceRecords, a: TiktokAsk) =>
  (await records.get<PostResult>(POSTS, keyOf(a.client, a.order, a.piece)))
    ?.state === "posted";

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
    const choice = await choiceOf(records, client, a.order, a.piece);
    return { ...a, ...(choice ? { choice } : {}) };
  }));
}

export type Saved = { ok: true }
  | { ok: false; why: "no-post" | "who" | "commercial" | "consent" };

/** Keeps the client's choices for one post they were asked about. */
export async function saveChoice(records: ServiceRecords, client: string,
  order: string, piece: string, c: TiktokChoice, by: string, at: string):
  Promise<Saved> {
  const key = keyOf(client, order, piece);
  const ask = await records.get<TiktokAsk>(ASKS, key);
  if (!ask) return { ok: false, why: "no-post" };
  const why = tiktokChoiceFault(c, ask.allowed.levels);
  if (why) return { ok: false, why };
  const off = (x: "comment" | "duet" | "stitch") =>
    c[x] === true && ask.allowed[x];
  await records.put(CHOICES, key, { who: c.who, comment: off("comment"),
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

async function ask(r: Run, x: ContentPiece) {
  const { accountId, publishAt } = r.s.planned[x.id]!;
  const video = x.media?.[0]?.contentType.startsWith("video/") ?? false;
  const username = r.s.linked.find((a) => a.accountId === accountId)
    ?.username ?? "TikTok";
  const key = keyOf(r.client, r.order, x.id);
  const had = await r.e.records.get<TiktokAsk>(ASKS, key);
  await r.e.records.put(ASKS, key, {
    client: r.client, order: r.order, piece: x.id, accountId, username,
    caption: x.caption, video, publishAt,
    allowed: had?.accountId === accountId ? had.allowed
      : await allowedOf(r, accountId, video) } satisfies TiktokAsk);
  await tell(r, `tiktok-ask/${accountId}`, say.tiktokChoices(username));
}

/** The pieces that may be queued; a TikTok one with no choice is put to
 * the client and held until they have chosen. */
export async function askTiktok(r: Run, ready: ContentPiece[]):
  Promise<ContentPiece[]> {
  const out: ContentPiece[] = [];
  for (const x of ready) {
    if (x.platform !== "tiktok"
      || await choiceOf(r.e.records, r.client, r.order, x.id)) {
      out.push(x);
      continue;
    }
    r.s.held[x.id] = ["tiktok-choices-missing"];
    await ask(r, x);
  }
  return out;
}

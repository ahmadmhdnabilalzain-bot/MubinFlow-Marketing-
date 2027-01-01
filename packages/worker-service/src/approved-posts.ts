// The step that turns an approved piece into a scheduled post: the
// piece's released design or video files, the words of its released
// copy, the platform and hour of its calendar slot. It stores the post
// and an action held for the client; nothing is sent from here. Ids
// come from the piece, so a second pass stores nothing twice. A newer
// release moves a post nobody has answered; after an answer it needs a
// new hold.
import type { FilmCheck } from "./types";
import { createHash } from "node:crypto";
import {
  marketingPayloadHash, MARKETING_ACTION_CLASSES,
} from "@payroll/contract";
import { marketingPlanSlots } from "@payroll/engine/marketing";
import {
  marketingLiveBody, marketingMine, marketingSlotKey, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { filesOf, type Job } from "./approved-files";
import { tooLong, wordsOf } from "./approved-words";

const CLASS = "publish-post-made-after-calendar-release";
const HOUR = 3_600_000, DAY = 24 * HOUR;
/** A slot older than this is not moved on: the piece is old news. */
const LATEST = 7 * DAY;
const KINDS: Record<string, string> = { reel: "short-video",
  video: "short-video", short: "short-video", carousel: "carousel",
  static: "image", "story-set": "story", text: "text" };

/** The frame-rate class of a film posted as it is: the written rule's
 * own for a reel, an ad or a talking piece (rule 5ai). Without one the
 * platform's check refuses the send. */
const filmClass = (kind: string) =>
  kind === "short-video" || kind === "story"
    ? { rateClass: "film" as const } : {};

type Body = Record<string, any>;
type Doc = { period?: string; key?: string; body: Body; jobNumber?: string;
  envelope: { artifact: string; version: number; status: string } };
export type ApprovedPost = { piece: string; post: string;
  state: "stored" | "updated" } | { piece: string; state: "left";
  why: string };
type Ctx = { film?: FilmCheck; s: MarketingStoreOps; client: string; at: string;
  docs: Doc[]; jobs: Job[]; rows: Body[]; actions: Body[] };

const idOf = (...parts: string[]) => {
  const h = createHash("sha256").update(parts.join("\n")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** The newest version of each artifact and piece that `keep` takes. */
function newest(docs: Doc[], keep: (d: Doc) => boolean) {
  const out = new Map<string, Doc>();
  for (const d of docs.filter(keep)) {
    const k = `${d.envelope.artifact}|${d.key ?? d.period}`
      + `|${d.jobNumber ?? ""}`;
    if ((out.get(k)?.envelope.version ?? 0) < d.envelope.version) {
      out.set(k, d);
    }
  }
  return out;
}

const slotAt = (slot: string) =>
  Date.parse(`${slot.replace(" ", "T")}:00+04:00`);

/** The slot's Gulf hour; one already past moves on a day at a time. */
function dueOf(slot: string, at: string): string {
  let t = slotAt(slot);
  const now = Date.parse(at);
  if (t <= now) t += Math.ceil((now - t + 1) / DAY) * DAY;
  return new Date(t).toISOString();
}

type Slot = { slot: Body; content: Body; message: Body };

function slotOf(calendar: Doc | undefined, piece: string): Slot | null {
  const row = (name: string) => (calendar?.body[name] as Body[]
    | undefined)?.find((r) =>
    marketingSlotKey(r.id) === marketingSlotKey(piece));
  const slot = row("postSlots"), content = row("postContent");
  const message = row("postMessage");
  return slot && content && message ? { slot, content, message } : null;
}

/** Whether the calendar starts a copy document for the piece. */
const planned = (calendar: Doc, piece: string) => marketingPlanSlots([{
  artifact: "content-calendar", version: calendar.envelope.version,
  status: "released", period: calendar.period!, body: calendar.body }])
  .triggers.some((t) => t.artifact === "copy-deliverable"
    && t.key === piece);

type Made = { slot: Slot; media: string[]; words: string;
  language: { language?: string };
  builtFrom: { artifact: string; version: number }[];
  job: { jobNumber?: string } };

/** What the post of a released piece holds now, or why it cannot. */
async function madeOf(c: Ctx, d: Doc):
  Promise<Made | { why: string }> {
  const released = newest(c.docs, (x) => x.envelope.status === "released");
  // of this piece's own order, never another's (piece-work.ts)
  const calendar = (await marketingMine(c.s, c.client, d.key,
    [...released.values()].filter((x) => x.envelope.artifact
      === "content-calendar" && x.period === d.period), d,
    { at: c.at }))[0];
  // its live slots alone: a pulled slot is as a dropped row
  const live = calendar && { ...calendar,
    body: marketingLiveBody(calendar as never, c.docs as never) as Body };
  const slot = slotOf(live, d.key!);
  if (!slot) return { why: "no released calendar slot" };
  const type = String(slot.content.contentType);
  if (!KINDS[type]) return { why: "this kind is not posted" };
  const files = filesOf(d.body.files ?? d.body.assets?.files ?? [],
    c.jobs, type, String(slot.message.language));
  if ("why" in files) return files;
  const copy = (await marketingMine(c.s, c.client, d.key,
    [...newest(c.docs, () => true).values()].filter((x) =>
      x.envelope.artifact === "copy-deliverable" && x.key === d.key), d,
    { at: c.at }))[0];
  const said = wordsOf(copy, planned(live!, d.key!), slot.message);
  if ("why" in said) return said;
  const long = tooLong(slot.slot.platform, said.words, c.rows);
  if (long) return { why: long };
  // only a language the words' script cannot tell is kept (5bf)
  const lang = String(slot.message.language);
  return { slot, media: files.media, words: said.words,
    language: ["ar", "en", "both"].includes(lang)
      ? {} : { language: lang },
    job: d.jobNumber ? { jobNumber: d.jobNumber } : {},
    builtFrom: [d, ...(copy ? [copy] : [])].map((x) => ({ artifact:
      x.envelope.artifact, version: x.envelope.version })) };
}

const bodyOf = ({ state: _state, ...body }: Body) => body;
const hashOf = (post: Body) =>
  marketingPayloadHash("post", bodyOf(post) as never);
const arabic = (words: string) => /[\u0600-\u06FF]/.test(words);

async function hold(c: Ctx, post: Body, slot: Slot, id: string,
  job: string | undefined) {
  const person = MARKETING_ACTION_CLASSES.find((x) => x.id === CLASS)
    ?.person ?? "client";
  const w = await c.s.create(c.client, "action", { id, client: c.client,
    classId: CLASS, agent: "social-media-manager",
    ...(job ? { jobNumber: job } : {}),
    platform: post.platform,
    item: { type: "calendar-slot", id: marketingSlotKey(slot.slot.id) },
    carriesArabic: arabic(post.words),
    payload: { type: "post", ref: post.id, hash: hashOf(post) },
    dueAt: post.dueAt, notAfter: new Date(Date.parse(post.dueAt)
      + 72 * HOUR).toISOString(), idempotencyKey: `piece-${id}`,
    allowedBy: { by: "awaiting", person }, state: "held",
    attempts: 0 } as never);
  if (!w.ok && w.code !== "exists") throw new Error(`action: ${w.message}`);
}

async function swap(c: Ctx, collection: "post" | "action", next: Body) {
  const had = await c.s.get(c.client, collection, next.id);
  if (!had.ok) throw new Error(`${collection}: ${next.id} is gone`);
  const w = await c.s.replace(c.client, collection, next as never,
    had.version);
  if (!w.ok) throw new Error(`${collection}: ${w.message}`);
}

const fresh = async (c: Ctx, d: Doc, m: Made, id: string) => {
  if (Date.parse(c.at) - slotAt(m.slot.slot.slot) > LATEST) {
    return left(d, "its slot is long past");
  }
  const post = { id, client: c.client, platform: m.slot.slot.platform,
    kind: KINDS[m.slot.content.contentType]!,
    ...filmClass(KINDS[m.slot.content.contentType]!), builtFrom: m.builtFrom,
    ...m.job, media: m.media, words: m.words, ...m.language,
    dueAt: dueOf(m.slot.slot.slot, c.at),
    state: "ready", platformFields: {} };
  const w = await c.s.create(c.client, "post", post as never);
  if (!w.ok) throw new Error(`post ${d.key}: ${w.message}`);
  await hold(c, post, m.slot, idOf("action", c.client, id), d.jobNumber);
  return { piece: d.key!, post: id, state: "stored" as const };
};

const left = (d: Doc, why: string): ApprovedPost =>
  ({ piece: d.key!, state: "left", why });

/** A post already stored: moved to the newer release where nobody has
 * answered it, held anew where the client sent it back. */
async function follow(c: Ctx, d: Doc, m: Made, had: Body):
Promise<ApprovedPost | null> {
  const mine = c.actions.filter((a) => a.payload?.ref === had.id);
  const live = mine.find((a) => a.state !== "cancelled");
  // the newer release's language only: an old one is not carried over
  const { language: _was, ...kept } = had;
  const next = { ...kept, media: m.media, words: m.words, ...m.language,
    builtFrom: m.builtFrom };
  const same = hashOf(next) === hashOf(had);
  if (!live) {
    // no action yet, or the client sent the old words back
    if (mine.length && same) return null;
    const post = { ...next, state: "ready" };
    if (!same || had.state !== "ready") await swap(c, "post", post);
    await hold(c, post, m.slot, idOf("action", c.client, had.id,
      ...(mine.length ? [hashOf(post)] : [])), d.jobNumber);
    return { piece: d.key!, post: had.id, state: "stored" };
  }
  if (same && live.payload.hash === hashOf(had)) return null;
  // the sender's sweep leaves an unanswered one "stored": still unanswered
  if (!["held", "stored"].includes(live.state)
    || live.allowedBy?.by !== "awaiting") {
    return same ? null
      : left(d, "a newer version is released after the answer");
  }
  if (!same) await swap(c, "post", next);
  await swap(c, "action", { ...live, carriesArabic: arabic(next.words),
    payload: { ...live.payload, hash: hashOf(next) } });
  return { piece: d.key!, post: had.id, state: "updated" };
}

/** A new film is measured before anything is asked of the client: one
 * that no platform would take is named now, not at its date. */
async function unfit(c: Ctx, m: Made): Promise<string | null> {
  const kind = KINDS[m.slot.content.contentType]!;
  if (!c.film || !filmClass(kind).rateClass) return null;
  const why = await c.film(c.client, m.media[0]!, m.slot.slot.platform,
    kind);
  return why === null ? null : `its film fails its check: ${why}`;
}

async function one(c: Ctx, d: Doc): Promise<ApprovedPost | null> {
  let id = idOf("post", c.client, d.period ?? "", d.key!);
  let had = await c.s.get(c.client, "post", id);
  const theirs = had.ok ? (had.record as Body).jobNumber : undefined;
  if (theirs && d.jobNumber && theirs !== d.jobNumber) {
    // two orders of one month share the slot's number
    id = idOf("post", c.client, d.period ?? "", d.key!, d.jobNumber);
    had = await c.s.get(c.client, "post", id);
  }
  const m = await madeOf(c, d);
  if ("why" in m) return left(d, m.why);
  if (had.ok) return follow(c, d, m, had.record as Body);
  const why = await unfit(c, m);
  return why === null ? fresh(c, d, m, id) : left(d, why);
}

async function listed<T>(s: MarketingStoreOps, client: string,
  collection: string): Promise<T[]> {
  const l = await s.list(client, collection as never);
  if (!l.ok) throw new Error(`${collection}: ${l.message}`);
  return l.records.map((r) => r.record as T);
}

/** Every approved piece of the client that is not yet a post, or has a
 * newer release. A piece that cannot be one is named with why. */
export async function storeApprovedPosts(s: MarketingStoreOps,
  client: string, at: string, film?: FilmCheck): Promise<ApprovedPost[]> {
  const docs = await listed<Doc>(s, client, "document");
  const pieces = [...newest(docs, (d) => d.envelope.status === "released"
    && !!d.key && /^(design|video)-deliverable$/.test(
    d.envelope.artifact)).values()];
  if (pieces.length === 0) return [];
  const c: Ctx = { s, client, at, docs, ...(film ? { film } : {}),
    jobs: await listed<Job>(s, client, "media-job"),
    rows: await listed<Body>(s, client, "capability"),
    actions: await listed<Body>(s, client, "action") };
  const out: ApprovedPost[] = [];
  for (const d of pieces) {
    const got = await one(c, d);
    if (got) out.push(got);
  }
  return out;
}

// A signed piece becomes a post. When a slot of a released calendar has
// its deliverable signed off (a design or a video) and its copy signed
// off, the host stores the post and the held action that asks the
// client, in one transaction, once for a piece and platform. The words
// are the copy's; the files are the ones exported for the slot's
// platform; where none exists the post is not made and the reason is
// named. A returned piece's new version replaces the post's content and
// asks the client again.
import { marketingLiveSlots, marketingPulledRows } from "./slot-live";
import { marketingAskOrder } from "./order-of";
import { marketingJudged, marketingPostIdFor, marketingSlotKey }
  from "./piece-work";
import { MARKETING_OTHERS, MARKETING_UNKNOWN, marketingPostFiles }
  from "./post-files";
import { marketingClientRow } from "./consent-row";
import { marketingNewDateRow } from "./date-row";
import { marketingKeepDate, type MarketingMadePair }
  from "./post-keep-date";
import { marketingExportRowsOver, marketingMayMake, marketingPostedWith,
  marketingSlotDue, marketingStillMaking,
  type MarketingFinishing } from "./post-once";
import { marketingAwaitedFiles } from "./awaited-files";
import {
  marketingPayloadHash, type MarketingAction, type MarketingPost,
  type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStoreOps }
  from "../ports";
import { marketingKeyedId } from "./common";
import { marketingKeptAll } from "./talks-read";
import { MARKETING_WORDS_UNREAD, marketingWordsRead }
  from "./words-unread";

const CLASS = "publish-post-made-after-calendar-release";
const HOUR = 3_600_000;
const KINDS: Record<string, MarketingPost["kind"]> = { static: "image",
  carousel: "carousel", reel: "short-video", short: "short-video",
  video: "long-video", "story-set": "story", text: "text",
  live: "short-video" };
const DONE = ["signed-off", "released"];
type Doc = MarketingStoredDocument;
type Slot = { id: string; slot: string; platform: string };

/** One slot's outcome. */
export type MarketingMadePost = { slot: string; platform: string;
  post?: string; why?: string;
  /** No file was exported: the post waits for one. */
  noFile?: true;
  /** Answered with the post of this other order: never in silence. */
  twin?: string;
  /** A piece of it is not signed. */
  unsigned?: true;
  /** Only another order's work is there: it is not taken. */
  clash?: true;
  /** Exports whose order cannot be told. */
  untold?: { subject: string; orders: string[] }[] };

const rows = (b: unknown, k: string): Record<string, any>[] =>
  Array.isArray((b as any)?.[k]) ? (b as any)[k] : [];

/** The signed documents of this slot, of any order. */
function signedAll(docs: Doc[], artifact: string, key: string) {
  return docs.filter((d) => d.envelope.artifact === artifact
    && d.key === key && DONE.includes(d.envelope.status));
}

type Untold = { subject: string; orders: string[] };

/** The newest of them that is of the calendar's order; `ask` where some
 * cannot be told. */
async function signed(s: MarketingStoreOps, client: string, docs: Doc[],
  artifact: string, key: string, cal: Doc):
  Promise<{ doc?: Doc | undefined; ask?: Untold }> {
  // one question for a slot: its answer serves its picture and its words
  const subject = `order signed ${key}`;
  const got = await marketingJudged(s, client,
    signedAll(docs, artifact, key), cal, subject);
  return { doc: got.mine.sort((a, b) =>
    b.envelope.version - a.envelope.version)[0],
  ...(got.ask ? { ask: { subject, orders: got.ask } } : {}) };
}

/** The words of one block of the copy: headline, then body. */
function blockWords(b: Record<string, any>): string | undefined {
  const h = b["headline"]?.[0]?.["words"];
  const t = b["body"]?.[0]?.["words"];
  const say = [h, t].filter((x) => typeof x === "string" && x !== "");
  return say.length ? say.join("\n\n") : undefined;
}

/** The words of the copy: the slot's language first, then every other
 * language the copy carries, so a bilingual slot publishes both. */
function wordsOf(copy: Doc, language: string): string | undefined {
  const blocks = rows(copy.body, "assets");
  const first = blocks.find((b) => b["language"] === language)
    ?? blocks[0];
  const order = first ? [first, ...blocks.filter((b) => b !== first)] : [];
  const seen = new Set<string>();
  for (const b of order) {
    const w = blockWords(b);
    if (w) seen.add(w);
  }
  return seen.size ? [...seen].join("\n\n") : undefined;
}

type Made = MarketingMadePair;

type Parts = { words?: string | undefined; media: string[];
  rateClass?: MarketingPost["rateClass"];
  holds?: MarketingPost["holds"];
  kind: MarketingPost["kind"]; refs: Doc[] };

function build(client: string, slot: Slot, cal: Doc, parts: Parts,
  id: string, version: string): Made {
  const refs = [cal, ...parts.refs].map((d) => ({
    artifact: d.envelope.artifact, version: d.envelope.version }));
  const post = { id, client, platform: slot.platform, kind: parts.kind,
    ...(cal.jobNumber ? { jobNumber: cal.jobNumber } : {}),
    builtFrom: refs, media: parts.media,
    ...(parts.words ? { words: parts.words } : {}),
    dueAt: marketingSlotDue(slot.slot),
    ...(parts.rateClass ? { rateClass: parts.rateClass } : {}),
    ...(parts.holds && Object.keys(parts.holds).length
      ? { holds: parts.holds } : {}),
    state: "ready", platformFields: {} } as unknown as MarketingPost;
  const { state: _s, ...body } = post;
  const due = post.dueAt;
  const job = [...parts.refs, cal].find((d) => d.jobNumber)?.jobNumber;
  return { post, action: { id: marketingKeyedId("action", client, CLASS, id,
    slot.platform, due, version), client, classId: CLASS,
  ...(job ? { jobNumber: job } : {}),
  agent: "social-media-manager", payload: { type: "post", ref: id,
    hash: marketingPayloadHash("post", body as never) },
  platform: slot.platform,
  item: { type: "calendar-slot", id: marketingSlotKey(slot.id) },
  carriesArabic: marketingCarriesArabic(post.words), dueAt: due,
  notAfter: new Date(Date.parse(due) + 168 * HOUR).toISOString(),
  idempotencyKey: `mk-${id}-${version}`,
  allowedBy: { by: "awaiting", person: "client" }, state: "held",
  attempts: 0 } as unknown as MarketingAction };
}

async function one(s: MarketingStoreOps, client: string, cal: Doc,
  docs: Doc[], slot: Slot): Promise<MarketingMadePost> {
  const out = { slot: slot.id, platform: slot.platform };
  const key = marketingSlotKey(slot.id);
  const content = rows(cal.body, "postContent").find((r) => r["id"]
    === slot.id);
  const video = content?.["contentType"] === "video"
    || content?.["contentType"] === "reel" || content?.["contentType"]
    === "short";
  const artifact = video ? "video-deliverable" : "design-deliverable";
  const work = await signed(s, client, docs, artifact, key, cal);
  const made = work.doc;
  const text = content?.["contentType"] === "text";
  const said = await signed(s, client, docs, "copy-deliverable", key, cal);
  const copy = said.doc;
  const lacks = !made && !text ? [artifact, "deliverable"] as const
    : !copy && !text ? ["copy-deliverable", "copy"] as const : undefined;
  if (lacks) {
    const other = signedAll(docs, lacks[0], key).length > 0;
    const untold = [work.ask, said.ask].filter((x) => x !== undefined);
    return { ...out, ...(other ? { clash: true as const } : {}),
      ...(untold.length ? { untold } : {}), unsigned: true,
      why: `the ${lacks[1]} is not signed` + (other
        ? `: ${MARKETING_OTHERS}its signed one is not taken` : "") };
  }
  const lang = rows(cal.body, "postMessage").find((r) => r["id"]
    === slot.id)?.["language"] ?? "en";
  const kind = KINDS[String(content?.["contentType"])] ?? "image";
  const id = await marketingPostIdFor(s, client, cal, slot);
  const { media, classes, holds, unknown, untold } = text
    ? { media: [], classes: [], holds: {}, unknown: false, untold: [] }
    : await marketingPostFiles(s, client, slot, cal,
      kind === "carousel" || kind === "story",
      made?.envelope.version ?? 1);
  if (!text && media.length === 0 && untold.length > 0) {
    return { ...out, untold, why: MARKETING_OTHERS
      + `an export is not taken for ${slot.platform} until it is told` };
  }
  if (!text && media.length === 0) return { ...out, noFile: true,
    why: `no file is exported for ${slot.platform}`
      + (unknown ? MARKETING_UNKNOWN : "") };
  if (classes.length > 1) return { ...out, noFile: true,
    why: "its films were exported in two frame-rate classes: "
      + classes.join(" and ") };
  const words = copy ? wordsOf(copy, String(lang)) : undefined;
  const refs = [made, copy].filter((d): d is Doc => d !== undefined);
  return place(s, client, cal, slot,
    { words, media, kind, refs, rateClass: classes[0], holds });
}

/** The change on this post that both makers answered "unchanged". */
async function keptBoth(s: MarketingStoreOps, client: string,
  post: string) {
  const l = await s.list(client, "client-change", (c) =>
    c.about.type === "piece" && c.about.post === post);
  // unread is never "nothing was sent back": the post waits
  if (!l.ok) return "unread" as const;
  const last = l.records.map((r) => r.record)
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  if (!last) return undefined;
  const answer = await s.get(client, "post-answer", last.id);
  if (!answer.ok && answer.code !== "not-found") return "unread" as const;
  return answer.ok && answer.record.givenBack
    ? { id: last.id, at: answer.record.asItWas?.at ?? last.at } : undefined;
}

async function place(s: MarketingStoreOps, client: string, cal: Doc,
  slot: Slot, parts: Parts): Promise<MarketingMadePost> {
  const out = { slot: slot.id, platform: slot.platform };
  const id = await marketingPostIdFor(s, client, cal, slot);
  const have = await s.get(client, "post", id);
  const v = parts.refs.map((d) => `${d.envelope.artifact}${d.envelope.version}`)
    .join("-");
  let again: { id: string; at: string } | undefined;
  if (have.ok) {
    const was = have.record.builtFrom.map((b) =>
      `${b.artifact}${b.version}`).join("-");
    const back = have.record.state === "changes-requested";
    // both makers kept their part: the answer is new, not the version
    const kept = back ? await keptBoth(s, client, id) : undefined;
    if (kept === "unread") return { ...out, why: MARKETING_WORDS_UNREAD };
    again = kept;
    if (!back || !again && was.includes(v) && v !== "") {
      return { ...out, post: id };
    }
  }
  const m = build(client, slot, cal, parts, id,
    again ? `${v}-${again.id.slice(0, 8)}` : v);
  // asked again after its time has passed: no date until a new one
  const lifted = marketingKeepDate(m, have.ok ? have.record : undefined,
    again?.at);
  if (lifted && !await marketingNewDateRow(s, client, again!.id, m.post,
    again!.at)) return { ...out, why: "its date row could not be raised" };
  const other = await marketingPostedWith(s, client, id, m.post,
    () => besideIds(s, client, cal, slot));
  // the same order's: this slot under its earlier name. Another's is told
  if (other) {
    return { ...out, post: other.id, ...(other.jobNumber === cal.jobNumber
      ? {} : { twin: other.jobNumber ?? "with no number" }) };
  }
  const w = have.ok ? await s.replace(client, "post", m.post, have.version)
    : await s.create(client, "post", m.post);
  if (!w.ok) return { ...out, why: w.message };
  const a = await s.create(client, "action", m.action);
  return a.ok || a.code === "exists" ? { ...out, post: id }
    : { ...out, why: a.message };
}

/** The post ids of the calendar's other slots. */
async function besideIds(s: MarketingStoreOps, client: string, cal: Doc,
  slot: Slot) {
  const ids = new Set<string>();
  for (const x of (cal.body as { postSlots?: Slot[] }).postSlots ?? []) {
    if (marketingSlotKey(x.id) === marketingSlotKey(slot.id)
      && x.platform === slot.platform) continue;
    ids.add(await marketingPostIdFor(s, client, cal, x));
  }
  return ids;
}

/** The slot's named client file has not come, or is still unread. */
async function clientsWait(store: Pick<
  import("../ports").MarketingStore, "list">, client: string, cal: Doc,
slot: Slot) {
  const key = marketingSlotKey(slot.id);
  return (await marketingAwaitedFiles(store, client)).files.some((f) =>
    f.key === key && (!f.jobNumber || f.jobNumber === cal.jobNumber));
}

/** A post that cannot be made is told to the account manager, outside
 * the rolled-back making. */
async function waitingOnFiles(store: Pick<
  import("../ports").MarketingStore, "get" | "list">, client: string,
cal: Doc, slot: Slot, made: MarketingMadePost | undefined, id: string,
at: string, finishing?: MarketingFinishing) {
  for (const u of made?.untold ?? []) {
    await marketingAskOrder(store as never, client, u.subject, u.orders,
      new Date().toISOString());
  }
  // where a question says why it waits, that is the one row
  if (made?.clash && !made.untold?.length) {
    // one row a post, to whoever looks after the client
    await marketingClientRow(store as never, client, `order ${id}`,
      `A post waits: ${made.why}.`, `${cal.envelope.date}T00:00:00Z`);
  }
  // its day has come and a piece is still unsigned: never in silence
  if (made?.unsigned && !made.clash && !made.untold?.length
    && marketingSlotDue(slot.slot) <= at) {
    await marketingClientRow(store as never, client, `unsigned ${id}`,
      `A post waits: ${made.why}.`, at);
  }
  if (made?.twin) {
    await marketingClientRow(store as never, client, `twin ${id}`,
      `A post waits: its files are already in a post of order ${made.twin}.`,
      `${cal.envelope.date}T00:00:00Z`);
  }
  if (!made?.noFile || !made.why
    || await marketingStillMaking(store, client, cal, slot, finishing)
    // the client's own file is still to come: their wait, not a fault
    || await clientsWait(store, client, cal, slot)) {
    return;
  }
  // the piece is signed and its making is over: a post that has no file
  // is never left in silence
  await marketingClientRow(store as never, client, `export ${id}`,
    `A post waits: ${made.why}.`, `${cal.envelope.date}T00:00:00Z`);
}

/** Makes the posts the signed pieces of a client call for. */
export async function marketingMakePosts(store: Pick<
  import("../ports").MarketingStore, "get" | "list" | "transaction">,
client: string, at = new Date().toISOString(),
finishing?: MarketingFinishing): Promise<MarketingMadePost[]> {
  const l = await marketingKeptAll(store, client, "document");
  // unread: the next pass makes them; the walk tells after three
  if (l.is === "unread") return [];
  const docs = l.records.map((x) => x.record);
  const cals = docs.filter((d) => d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  const out: MarketingMadePost[] = [];
  for (const cal of cals) {
    const live = marketingLiveSlots<Slot>(cal, docs);
    for (const slot of rows(cal.body, "postSlots") as Slot[]) {
      if (!live.some((x) => x.id === slot.id)) {
        await marketingPulledRows(store as never, client, cal, slot, at);
        continue;
      }
      if (!await marketingMayMake(store, client, cal, cals, slot)) continue;
      await store.transaction(client, async (tx) => {
        const x = await one(tx, client, cal, docs, slot);
        out.push(x);
        return x.why ? marketingRefuse("not-made", x.why) : marketingOk();
      });
      const id = await marketingPostIdFor(store as never, client, cal, slot);
      await waitingOnFiles(store, client, cal, slot, out.at(-1), id, at,
        finishing);
      // outside the making, which a refusal rolls back
      const made = out.at(-1);
      if (made && (!made.why || made.why === MARKETING_WORDS_UNREAD)) {
        await marketingWordsRead(store as never, client, id,
          !made.why, `${cal.envelope.date}T00:00:00Z`);
      }
    }
  }
  await marketingExportRowsOver(store as never, client,
    new Date().toISOString());
  return out;
}

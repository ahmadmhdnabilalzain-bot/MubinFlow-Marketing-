// A signed piece becomes a post. When a slot of a released calendar has
// its deliverable signed off (a design or a video) and its copy signed
// off, the host stores the post and the held action that asks the
// client, in one transaction, once for a piece and platform. The words
// are the copy's; the files are the ones exported for the slot's
// platform; where none exists the post is not made and the reason is
// named. A returned piece's new version replaces the post's content and
// asks the client again.
import { marketingClientRow } from "./consent-row";
import {
  marketingPayloadHash, type MarketingAction, type MarketingPost,
  type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStoreOps }
  from "../ports";
import { marketingKeyedId } from "./common";
import { marketingActsOf } from "./records-act";
import { marketingPieceIdOf } from "./piece-id";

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
  post?: string; why?: string };

const keyOf = (id: string) => id.replace(/_/g, "-");
const gulf = (t: string) => new Date(Date.parse(`${t.replace(" ", "T")}:00Z`)
  - 4 * HOUR).toISOString();
const rows = (b: unknown, k: string): Record<string, any>[] =>
  Array.isArray((b as any)?.[k]) ? (b as any)[k] : [];

function signed(docs: Doc[], artifact: string, key: string) {
  return docs.filter((d) => d.envelope.artifact === artifact
    && d.key === key && DONE.includes(d.envelope.status))
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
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

type Files = { media: string[];
  classes: NonNullable<MarketingPost["rateClass"]>[];
  holds: NonNullable<MarketingPost["holds"]> };

/** The files exported for a platform, and the frame-rate classes their
 * exports named. */
async function filesFor(s: MarketingStoreOps, client: string,
  piece: string, platform: string, many: boolean,
  version: number): Promise<Files> {
  const acts = (await marketingActsOf(s, client, piece)).filter((a) =>
    (a.act === "export" || a.act === "export-picture")
    && a.outcome === "done" && a.file !== undefined
    // an old version's file never goes with a new one
    && (a.docVersion ?? 1) === version
    && a.profile?.startsWith(`${platform}.`)).sort((a, b) => a.n - b.n);
  const files = [...new Set(acts.map((a) => a.file!))];
  const media = many ? files : files.slice(-1);
  const classes = media.flatMap((f) =>
    acts.filter((a) => a.file === f).at(-1)?.rateClass ?? []);
  const holds = Object.fromEntries(media.flatMap((f) => {
    const h = acts.filter((a) => a.file === f).at(-1)?.holds;
    return h ? [[f, h]] : [];
  }));
  return { media, classes: [...new Set(classes)], holds };
}

type Made = { post: MarketingPost; action: MarketingAction };

type Parts = { words?: string | undefined; media: string[];
  rateClass?: MarketingPost["rateClass"];
  holds?: MarketingPost["holds"];
  kind: MarketingPost["kind"]; refs: Doc[] };

function build(client: string, slot: Slot, cal: Doc, parts: Parts,
  id: string, version: string): Made {
  const refs = [cal, ...parts.refs].map((d) => ({
    artifact: d.envelope.artifact, version: d.envelope.version }));
  const post = { id, client, platform: slot.platform, kind: parts.kind,
    builtFrom: refs, media: parts.media,
    ...(parts.words ? { words: parts.words } : {}), dueAt: gulf(slot.slot),
    ...(parts.rateClass ? { rateClass: parts.rateClass } : {}),
    ...(parts.holds && Object.keys(parts.holds).length
      ? { holds: parts.holds } : {}),
    state: "ready", platformFields: {} } as unknown as MarketingPost;
  const { state: _s, ...body } = post;
  const due = post.dueAt;
  return { post, action: { id: marketingKeyedId("action", client, CLASS, id,
    slot.platform, due, version), client, classId: CLASS,
  agent: "social-media-manager", payload: { type: "post", ref: id,
    hash: marketingPayloadHash("post", body as never) },
  platform: slot.platform, item: { type: "calendar-slot", id: keyOf(slot.id) },
  carriesArabic: marketingCarriesArabic(post.words), dueAt: due,
  notAfter: new Date(Date.parse(due) + 168 * HOUR).toISOString(),
  idempotencyKey: `mk-${id}-${version}`,
  allowedBy: { by: "awaiting", person: "client" }, state: "held",
  attempts: 0 } as unknown as MarketingAction };
}

async function one(s: MarketingStoreOps, client: string, cal: Doc,
  docs: Doc[], slot: Slot): Promise<MarketingMadePost> {
  const out = { slot: slot.id, platform: slot.platform };
  const key = keyOf(slot.id);
  const content = rows(cal.body, "postContent").find((r) => r["id"]
    === slot.id);
  const video = content?.["contentType"] === "video"
    || content?.["contentType"] === "reel" || content?.["contentType"]
    === "short";
  const made = signed(docs, video ? "video-deliverable"
    : "design-deliverable", key);
  const text = content?.["contentType"] === "text";
  const copy = signed(docs, "copy-deliverable", key);
  if (!made && !text) return { ...out, why: "the deliverable is not signed" };
  if (!copy && !text) return { ...out, why: "the copy is not signed" };
  const lang = rows(cal.body, "postMessage").find((r) => r["id"]
    === slot.id)?.["language"] ?? "en";
  const piece = marketingPieceIdOf(client, key, "slot");
  const kind = KINDS[String(content?.["contentType"])] ?? "image";
  const { media, classes, holds } = text
    ? { media: [], classes: [], holds: {} }
    : await filesFor(s, client, piece, slot.platform,
      kind === "carousel" || kind === "story",
      made?.envelope.version ?? 1);
  if (!text && media.length === 0) return { ...out, why: "no file is "
    + `exported for ${slot.platform}` };
  if (classes.length > 1) return { ...out, why: "its films were exported "
    + `in two frame-rate classes: ${classes.join(" and ")}` };
  const words = copy ? wordsOf(copy, String(lang)) : undefined;
  const refs = [made, copy].filter((d): d is Doc => d !== undefined);
  return place(s, client, cal, slot,
    { words, media, kind, refs, rateClass: classes[0], holds });
}

async function place(s: MarketingStoreOps, client: string, cal: Doc,
  slot: Slot, parts: Parts): Promise<MarketingMadePost> {
  const out = { slot: slot.id, platform: slot.platform };
  const id = marketingKeyedId("post", client, slot.id, slot.platform);
  const have = await s.get(client, "post", id);
  const v = parts.refs.map((d) => `${d.envelope.artifact}${d.envelope.version}`)
    .join("-");
  if (have.ok) {
    const was = have.record.builtFrom.map((b) =>
      `${b.artifact}${b.version}`).join("-");
    if (have.record.state !== "changes-requested"
      || was.includes(v) && v !== "") return { ...out, post: id };
  }
  const m = build(client, slot, cal, parts, id, v);
  const w = have.ok ? await s.replace(client, "post", m.post, have.version)
    : await s.create(client, "post", m.post);
  if (!w.ok) return { ...out, why: w.message };
  const a = await s.create(client, "action", m.action);
  return a.ok || a.code === "exists" ? { ...out, post: id }
    : { ...out, why: a.message };
}

/** A post sent back that cannot be made for want of its new files is
 * told to the account manager, outside the rolled-back making. */
async function waitingOnFiles(store: Pick<
  import("../ports").MarketingStore, "get">, client: string, cal: Doc,
slot: Slot, made: MarketingMadePost | undefined) {
  if (!made?.why?.startsWith("no file")) return;
  const id = marketingKeyedId("post", client, slot.id, slot.platform);
  const post = await store.get(client, "post", id);
  if (!post.ok || post.record.state !== "changes-requested") return;
  await marketingClientRow(store as never, client, `export ${id}`,
    `A post the client sent back waits: ${made.why}.`,
    `${cal.envelope.date}T00:00:00Z`);
}

/** Makes the posts the signed pieces of a client call for. */
export async function marketingMakePosts(store: Pick<
  import("../ports").MarketingStore, "get" | "list" | "transaction">,
client: string): Promise<MarketingMadePost[]> {
  const l = await store.list(client, "document");
  if (!l.ok) return [];
  const docs = l.records.map((x) => x.record);
  const cals = docs.filter((d) => d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  const out: MarketingMadePost[] = [];
  for (const cal of cals) {
    for (const slot of rows(cal.body, "postSlots") as Slot[]) {
      const r = await store.transaction(client, async (tx) => {
        const x = await one(tx, client, cal, docs, slot);
        out.push(x);
        return x.why ? marketingRefuse("not-made", x.why) : marketingOk();
      });
      void r;
      await waitingOnFiles(store, client, cal, slot, out.at(-1));
    }
  }
  return out;
}

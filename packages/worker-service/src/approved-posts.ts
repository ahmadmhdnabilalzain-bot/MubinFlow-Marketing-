// The step that turns an approved piece into a scheduled post: the
// piece's released design or video file, the words of its released copy
// (else the calendar's hook), the platform and hour of its calendar
// slot. It stores the post and an action held for the client; nothing
// is sent from here. Ids come from the piece, so a second pass stores
// nothing twice.
import { createHash } from "node:crypto";
import {
  marketingPayloadHash, MARKETING_ACTION_CLASSES,
} from "@payroll/contract";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";

const CLASS = "publish-post-made-after-calendar-release";
const HOUR = 3_600_000, DAY = 24 * HOUR;
/** A slot older than this is not moved on: the piece is old news. */
const LATEST = 7 * DAY;
const KINDS: Record<string, string> = { reel: "short-video",
  video: "short-video", short: "short-video", carousel: "carousel",
  static: "image", "story-set": "story", text: "text" };

type Body = Record<string, any>;
type Doc = { period?: string; key?: string; body: Body;
  envelope: { artifact: string; version: number; status: string } };
type Job = { result?: string };
export type ApprovedPost = { piece: string; post: string;
  state: "stored" } | { piece: string; state: "left"; why: string };

const idOf = (...parts: string[]) => {
  const h = createHash("sha256").update(parts.join("\n")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
};

/** The newest released document of each artifact and piece. */
function released(docs: Doc[]) {
  const out = new Map<string, Doc>();
  for (const d of docs) {
    if (d.envelope.status !== "released") continue;
    const k = `${d.envelope.artifact}|${d.key ?? d.period}`;
    if ((out.get(k)?.envelope.version ?? 0) < d.envelope.version) {
      out.set(k, d);
    }
  }
  return out;
}

/** The stored files of the piece: those the host rendered and kept. */
function filesOf(piece: Doc, jobs: Job[]): string[] {
  const rows: Body[] = piece.body.files ?? piece.body.assets?.files ?? [];
  for (const r of rows) {
    const hash = String(r.fileHash ?? "").slice(0, 24);
    const found = hash && jobs.find((j) => j.result?.includes(hash));
    // one file a post: the sizes are the same piece
    if (found) return [found.result!];
  }
  return [];
}

/** The copywriter's words in the slot's language, else the hook. */
function wordsOf(copy: Doc | undefined, said: Body): string {
  const want = said.language === "both" ? ["en", "ar"] : [said.language];
  const assets: Body[] = copy?.body.assets ?? [];
  const lines = want.flatMap((lang) => {
    const a = assets.find((x) => x.language === lang);
    const w = a?.body?.[0]?.words ?? a?.headline?.[0]?.words;
    return typeof w === "string" ? [w] : [];
  });
  return (lines.length ? lines.join("\n\n") : String(said.hook ?? ""))
    .slice(0, 5000);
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
  const norm = (s: string) => s.replace(/_/g, "-");
  const row = (name: string) => (calendar?.body[name] as Body[]
    | undefined)?.find((r) => norm(r.id) === norm(piece));
  const slot = row("postSlots"), content = row("postContent");
  const message = row("postMessage");
  return slot && content && message ? { slot, content, message } : null;
}

async function store(s: MarketingStoreOps, client: string, d: Doc,
  made: { s: Slot; media: string[]; words: string }, at: string) {
  const piece = d.key!, kind = KINDS[made.s.content.contentType]!;
  const id = idOf("post", client, d.period ?? "", piece);
  const dueAt = dueOf(made.s.slot.slot, at);
  const had = await s.get(client, "post", id);
  const post = had.ok ? had.record : { id, client,
    platform: made.s.slot.platform, kind, builtFrom: [{ artifact:
      d.envelope.artifact, version: d.envelope.version }],
    media: made.media, words: made.words, dueAt, state: "ready",
    platformFields: {} };
  if (!had.ok) {
    const w = await s.create(client, "post", post as never);
    if (!w.ok) throw new Error(`post ${piece}: ${w.message}`);
  }
  const { state: _state, ...body } = post as Body;
  const person = MARKETING_ACTION_CLASSES.find((c) => c.id === CLASS)
    ?.person ?? "client";
  const w = await s.create(client, "action", {
    id: idOf("action", client, id), client, classId: CLASS,
    agent: "social-media-manager", platform: body.platform,
    item: { type: "calendar-slot", id: made.s.slot.id },
    carriesArabic: /[\u0600-\u06FF]/.test(made.words),
    payload: { type: "post", ref: id,
      hash: marketingPayloadHash("post", body as never) },
    dueAt: body.dueAt, notAfter: new Date(Date.parse(body.dueAt)
      + 72 * HOUR).toISOString(), idempotencyKey: `piece-${id}`,
    allowedBy: { by: "awaiting", person }, state: "held",
    attempts: 0 } as never);
  if (!w.ok && w.code !== "exists") {
    throw new Error(`action ${piece}: ${w.message}`);
  }
  return { id, fresh: w.ok };
}

async function listed<T>(s: MarketingStoreOps, client: string,
  collection: string): Promise<T[]> {
  const l = await s.list(client, collection as never);
  if (!l.ok) throw new Error(`${collection}: ${l.message}`);
  return l.records.map((r) => r.record as T);
}

/** Every approved piece of the client that is not yet a post. A piece
 * that cannot be one is named with why. */
export async function storeApprovedPosts(s: MarketingStoreOps,
  client: string, at: string): Promise<ApprovedPost[]> {
  const docs = released(await listed<Doc>(s, client, "document"));
  const pieces = [...docs.values()].filter((d) => d.key
    && /^(design|video)-deliverable$/.test(d.envelope.artifact));
  if (pieces.length === 0) return [];
  const jobs = await listed<Job>(s, client, "media-job");
  const out: ApprovedPost[] = [];
  for (const d of pieces) {
    const left = (why: string) => out.push({ piece: d.key!,
      state: "left", why });
    const slot = slotOf(docs.get(`content-calendar|${d.period}`), d.key!);
    if (!slot) { left("no released calendar slot"); continue; }
    if (!KINDS[slot.content.contentType]) {
      left("this kind is not posted"); continue;
    }
    if (Date.parse(at) - slotAt(slot.slot.slot) > LATEST) {
      left("its slot is long past"); continue;
    }
    const media = filesOf(d, jobs);
    if (media.length === 0) { left("no rendered file is kept"); continue; }
    const words = wordsOf(docs.get(`copy-deliverable|${d.key}`),
      slot.message);
    const got = await store(s, client, d, { s: slot, media, words }, at);
    if (got.fresh) {
      out.push({ piece: d.key!, post: got.id, state: "stored" });
    }
  }
  return out;
}

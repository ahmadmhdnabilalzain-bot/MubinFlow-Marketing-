// Publishing to Instagram, from the content-publishing pages: a
// container is made (with the file as an address, or uploaded as
// bytes for a film), waited for, then published. The steps are noted
// as they are taken, so a call that stops between them is resumed
// from the container and never begun again.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MarketingPost } from "@payroll/contract";
import type { MetaCtx } from "./ctx";
import { isId, send, type Ans, type Json, type Who } from "./graph";
import { outcomeUnknown, sendOnce, type Steps } from "./ledger";
import {
  addressOf, filmOf, isJpeg, kindOfFile, upTime,
} from "./media";
import type { Extra } from "./plan";
import type { Session } from "./session";

type Cx = { ctx: MetaCtx; client: string; w: Who; token: string;
  ig: string; steps: Steps; x: Extra; words?: string | undefined };
type Done = { platformPostId: string; status: "published" };
const post = (c: Cx, path: string, form: Record<string, string | number
  | boolean>) => send(c.ctx, c.w, c.token, { method: "POST", path, form });
const no = (m: string) => marketingRefuse("operation-not-offered", m);
const bad = (m: string) => marketingRefuse("invalid-input", m);

/** The quota is read before a publication; at the limit it refuses. */
async function quota(c: Cx): Ans<{ used: number; total: number }> {
  const r = await send(c.ctx, c.w, c.token, { method: "GET",
    path: `${c.ig}/content_publishing_limit`,
    query: { fields: "quota_usage,config" } });
  if (!r.ok) return r;
  const d = (Array.isArray(r.json.data) ? r.json.data[0] : undefined) as
    Json | undefined;
  const used = d?.quota_usage, total = d?.config?.quota_total;
  if (typeof used !== "number" || typeof total !== "number") {
    return marketingRefuse("platform-error", "the publishing quota "
      + "could not be read, so nothing was published");
  }
  if (used >= total) {
    const t = await c.ctx.o.clock.now();
    const by = t.ok ? new Date(Date.parse(t.instant) + 86_400_000)
      .toISOString() : "within 24 hours";
    return marketingRefuse("rate-limited", `Meta allows ${total} posts `
      + `in a moving 24 hours and ${used} are used; come back by ${by} `
      + "at the latest");
  }
  await c.steps.set("quota", `${used}/${total}`);
  return marketingOk({ used, total });
}

const idOf = (j: Json) => isId(j.id) ? j.id : undefined;
const unsafe = () => marketingRefuse("platform-error", "Meta's answer "
  + "carried an identifier that is not safe to use");

/** Makes one container (once: a noted one is reused). A film goes up
 * as bytes; a picture is an address Meta fetches. */
async function container(c: Cx, name: string, file: string,
  form: Record<string, string | number | boolean>): Ans<{ id: string }> {
  const have = c.steps.get(name);
  const kind = kindOfFile(file);
  // A film's container counts only once its bytes have gone up.
  const sent = `up:${name}`;
  if (have && (kind !== "video" || c.steps.get(sent))) {
    return marketingOk({ id: have });
  }
  if (kind === "image" && !isJpeg(file)) return bad("Instagram takes "
    + `JPEG pictures only: ${file}`);
  if (kind === undefined) return bad(`the file ${file} is not a picture `
    + "or a film");
  const f = { ...form };
  let film: Film | undefined;
  if (kind === "image") {
    const a = await addressOf(c.ctx, c.client, "instagram", "image", file);
    if (!a.ok) return a;
    f.image_url = a.url;
  } else {
    const b = await filmOf(c.ctx, c.client, "instagram", file);
    if (!b.ok) return b;
    film = b; f.upload_type = "resumable";
  }
  try {
    let id = have;
    if (!id) {
      const r = await post(c, `${c.ig}/media`, f);
      if (!r.ok) return r;
      id = idOf(r.json);
      if (!id) return unsafe();
      await c.steps.set(name, id);
    }
    if (film) {
      const u = await upload(c, id, film);
      if (!u.ok) return u;
      await c.steps.set(sent, "1");
    }
    return marketingOk({ id });
  } finally { film?.done(); }
}

type Film = { path: string; size: number; done: () => void };

async function upload(c: Cx, id: string, film: Film) {
  const r = await send(c.ctx, c.w, c.token, { method: "POST", path: id,
    url: `https://rupload.facebook.com/ig-api-upload/${c.ctx.version}/${id}`,
    scheme: "OAuth", timeoutMs: upTime(c.ctx), headers: { offset: "0",
      file_size: String(film.size) },
    file: { path: film.path, size: film.size,
      type: "application/octet-stream" } });
  return r.ok && r.json.success !== true ? marketingRefuse("platform-error",
    "Meta did not confirm the upload") : r;
}

/** Waits for a container, a bounded number of looks. */
async function waitFor(c: Cx, id: string): Ans<object> {
  const { max, everyMs } = c.ctx.o.polls ?? { max: 6, everyMs: 60_000 };
  for (let n = 0; n < max; n++) {
    if (n > 0) await (c.ctx.o.sleep ?? ((ms) => new Promise<void>((r) =>
      setTimeout(r, ms))))(everyMs);
    const r = await send(c.ctx, c.w, c.token, { method: "GET", path: id,
      query: { fields: "status_code" } });
    if (!r.ok) return r;
    const s = r.json.status_code;
    if (s === "FINISHED") return marketingOk();
    if (s === "ERROR" || s === "EXPIRED") return marketingRefuse(
      "platform-error", `Meta said: the container ended as ${s}`);
    if (s === "PUBLISHED") return marketingRefuse("platform-error",
      "Meta said: the container shows as published but gave no id; look "
      + "at the account before trying again");
  }
  return marketingRefuse("platform-error", "the container was not "
    + "finished after the looks allowed; repeat the call with the same "
    + "key to go on from it");
}

const tagJson = (x: Extra) => x.tags.length ? JSON.stringify(x.tags.map(
  (t) => ({ username: t.who, x: t.x, y: t.y }))) : undefined;
const opt = (o: Record<string, string | number | boolean | undefined>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined &&
    v !== "")) as Record<string, string | number | boolean>;

async function build(c: Cx, p: MarketingPost): Ans<{ id: string }> {
  const m = p.media;
  const common = opt({ location_id: c.x.location, user_tags: tagJson(c.x) });
  if (p.kind === "short-video") {
    const cover = c.x.cover ? await addressOf(c.ctx, c.client, "instagram",
      "cover", c.x.cover) : undefined;
    if (cover && !cover.ok) return cover;
    return container(c, "main", m[0] ?? "", opt({ ...common,
      media_type: "REELS", caption: c.words,
      share_to_feed: c.x.share, thumb_offset: c.x.thumbOffsetMs,
      cover_url: cover?.url, collaborators: c.x.collaborators.join(",") }));
  }
  if (p.kind === "story") {
    if (c.words) return bad("our connector sends no caption on a story");
    return container(c, "main", m[0] ?? "", { ...common,
      media_type: "STORIES" });
  }
  if (p.kind === "carousel") return carousel(c, p);
  return container(c, "main", m[0] ?? "", opt({ ...common,
    caption: c.words, alt_text: c.x.alt(0) }));
}

async function carousel(c: Cx, p: MarketingPost): Ans<{ id: string }> {
  if (p.media.length < 2 || p.media.length > 20) return bad("a carousel "
    + "holds 2 to 20 files");
  const kids: string[] = [];
  for (const [i, f] of p.media.entries()) {
    const r = await container(c, `child${i}`, f, opt({
      is_carousel_item: true, alt_text: kindOfFile(f) === "image"
        ? c.x.alt(i) : undefined,
      ...(kindOfFile(f) === "video" ? { media_type: "VIDEO" } : {}) }));
    if (!r.ok) return r;
    kids.push(r.id);
  }
  const have = c.steps.get("main");
  if (have) return marketingOk({ id: have });
  const r = await post(c, `${c.ig}/media`, opt({ media_type: "CAROUSEL",
    children: kids.join(","), caption: c.words, location_id: c.x.location,
    collaborators: c.x.collaborators.join(","), share_to_feed: c.x.share }));
  if (!r.ok) return r;
  const id = idOf(r.json);
  if (!id) return unsafe();
  await c.steps.set("main", id);
  return marketingOk({ id });
}

const KINDS = ["image", "infographic", "testimonial", "carousel",
  "short-video", "story"];

/** Publishes one post; resumes from the steps already noted. */
export async function igPublish(ctx: MetaCtx, client: string, s: Session,
  p: MarketingPost, x: Extra, steps: Steps): Ans<Done> {
  ctx = classed(ctx, p.rateClass, p.holds);
  if (!s.ig) return marketingRefuse("not-linked", "no Instagram account");
  if (!KINDS.includes(p.kind)) return no(`Instagram: no way to publish `
    + `"${p.kind}" was read on Meta's pages`);
  const c: Cx = { ctx, client, token: s.user, ig: s.ig, steps, x,
    w: { client, platform: "instagram" }, words: p.words };
  const done = steps.get("media");
  if (done) return marketingOk({ platformPostId: done,
    status: "published" as const });
  if (steps.pending()) return outcomeUnknown();
  const q = await quota(c);
  if (!q.ok) return q;
  const k = await build(c, p);
  if (!k.ok) return k;
  const w = await waitFor(c, k.id);
  if (!w.ok) return w;
  const r = await sendOnce(steps, "publish", () => post(c,
    `${c.ig}/media_publish`, { creation_id: k.id }));
  if (!r.ok) return r;
  const id = idOf(r.json);
  if (!id) return unsafe();
  await steps.set("media", id);
  return marketingOk({ platformPostId: id, status: "published" as const });
}

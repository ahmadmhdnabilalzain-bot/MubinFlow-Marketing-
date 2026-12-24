// Publishing to a Facebook Page, from the Pages posts, photos,
// videos and reels pages (read 2026-12-06): a plain post (feed), a
// picture (bytes in the form), several pictures (each uploaded
// unpublished, then one post), a film (an address Meta fetches) and
// a reel (bytes to the upload host). Each step taken is noted.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MarketingPost } from "@payroll/contract";
import type { MetaCtx } from "./ctx";
import { send, type Ans, type Json, type Who } from "./graph";
import { outcomeUnknown, sendOnce, type Steps } from "./ledger";
import {
  addressOf, bytesOf, filmOf, kindOfFile, multipart,
} from "./media";
import { upTime } from "./media";
import type { Extra } from "./plan";
import type { Session } from "./session";

type Cx = { ctx: MetaCtx; client: string; w: Who; token: string;
  page: string; steps: Steps; x: Extra; p: MarketingPost };
type Done = { platformPostId: string; status: "published" };
type Form = Record<string, string | number | boolean>;
const ID = /^\d{1,30}(_\d{1,30})?$/;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const no = (m: string) => marketingRefuse("operation-not-offered", m);
const unsafe = () => marketingRefuse("platform-error", "Meta's answer "
  + "carried an identifier that is not safe to use");
const opt = (o: Record<string, string | number | boolean | undefined>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined
    && v !== "")) as Form;
const done = (id: string): Ans<Done> => Promise.resolve(marketingOk({
  platformPostId: id, status: "published" as const }));
const type = (f: string) => /\.png$/i.test(f) ? "image/png"
  : /\.gif$/i.test(f) ? "image/gif" : "image/jpeg";
const tagsJson = (x: Extra) => x.tags.length ? JSON.stringify(x.tags.map(
  (t) => ({ tag_uid: t.who, x: t.x, y: t.y }))) : undefined;

const post = (c: Cx, path: string, form: Form) => send(c.ctx, c.w,
  c.token, { method: "POST", path, form });

/** A picture, as bytes in a multipart form; `hidden` for a carousel. */
async function photo(c: Cx, file: string, i: number, hidden: boolean):
  Ans<{ id: string; postId?: string }> {
  const have = c.steps.get(`photo${i}`);
  if (have) return marketingOk({ id: have });
  if (kindOfFile(file) !== "image") return bad(`${file} is not a picture`);
  const b = await bytesOf(c.ctx, c.client, "facebook", "image", file);
  if (!b.ok) return b;
  const fields = Object.fromEntries(Object.entries(opt({
    caption: hidden ? undefined : c.p.words, alt_text_custom: c.x.alt(i),
    place: c.x.location, tags: tagsJson(c.x),
    ...(hidden ? { published: false, temporary: true } : {}) }))
    .map(([k, v]) => [k, String(v)]));
  const body = multipart(fields, { name: "source", filename: "file",
    data: b.bytes, type: type(file) });
  const go = () => send(c.ctx, c.w, c.token, { method: "POST",
    path: `${c.page}/photos`, bytes: body, timeoutMs: upTime(c.ctx) });
  const r = await (hidden ? go() : sendOnce(c.steps, "photo", go));
  if (!r.ok) return r;
  const id = String(r.json.id ?? "");
  if (!ID.test(id)) return unsafe();
  const postId = r.json.post_id === undefined ? undefined
    : String(r.json.post_id);
  if (postId !== undefined && !ID.test(postId)) return unsafe();
  await c.steps.set(`photo${i}`, id);
  return marketingOk({ id, ...(postId ? { postId } : {}) });
}

async function pictures(c: Cx): Ans<Done> {
  const m = c.p.media;
  if (c.p.kind !== "carousel" && m.length === 1) {
    const r = await photo(c, m[0]!, 0, false);
    return r.ok ? done(r.postId ?? r.id) : r;
  }
  if (m.length < 2 || m.length > 10) return bad("several pictures: 2 to 10");
  const ids: string[] = [];
  for (const [i, f] of m.entries()) {
    const r = await photo(c, f, i, true);
    if (!r.ok) return r;
    ids.push(r.id);
  }
  const r = await sendOnce(c.steps, "feed", () => post(c,
    `${c.page}/feed`, opt({ message: c.p.words, place: c.x.location,
      ...Object.fromEntries(ids.map((id, i) =>
        [`attached_media[${i}]`, JSON.stringify({ media_fbid: id })])) })));
  return fed(r);
}

const fed = (r: Awaited<Ans<{ json: Json }>>): Ans<Done> => {
  if (!r.ok) return Promise.resolve(r);
  const id = String(r.json.id ?? "");
  return ID.test(id) ? done(id) : Promise.resolve(unsafe());
};

async function film(c: Cx): Ans<Done> {
  if (c.x.location || c.x.tags.length) return no("Facebook: the page for "
    + "a Page's film lists no place or tags");
  const a = await addressOf(c.ctx, c.client, "facebook", "video",
    c.p.media[0]!);
  if (!a.ok) return a;
  return fed(await sendOnce(c.steps, "film", () => post(c,
    `${c.page}/videos`, opt({ file_url: a.url, description: c.p.words,
      title: c.x.title, published: true }))));
}

/** Starts the reel once and sends its bytes until Meta has them. */
async function uploadReel(c: Cx): Ans<{ id: string }> {
  let id = c.steps.get("reel");
  if (id && c.steps.get("reel-up")) return marketingOk({ id });
  const b = await filmOf(c.ctx, c.client, "facebook", c.p.media[0]!);
  if (!b.ok) return b;
  try {
    if (!id) {
      const s = await post(c, `${c.page}/video_reels`,
        { upload_phase: "start" });
      if (!s.ok) return s;
      id = String(s.json.video_id ?? "");
      if (!ID.test(id)) return unsafe();
      await c.steps.set("reel", id);
    }
    const u = await send(c.ctx, c.w, c.token, { method: "POST", path: id,
      url: "https://rupload.facebook.com/video-upload/"
        + `${c.ctx.version}/${id}`, scheme: "OAuth",
      timeoutMs: upTime(c.ctx), headers: { offset: "0",
        file_size: String(b.size) }, file: { path: b.path, size: b.size,
        type: "application/octet-stream" } });
    if (!u.ok) return u;
    if (u.json.success !== true) return marketingRefuse("platform-error",
      "Meta did not confirm the upload");
    await c.steps.set("reel-up", "1");
    return marketingOk({ id });
  } finally { b.done(); }
}

async function reel(c: Cx): Ans<Done> {
  const up = await uploadReel(c);
  if (!up.ok) return up;
  const id = up.id;
  const f = await sendOnce(c.steps, "finish", () => post(c,
    `${c.page}/video_reels`, opt({ video_id: id, upload_phase: "finish",
      video_state: "PUBLISHED", description: c.p.words,
      title: c.x.title, place: c.x.location })));
  if (!f.ok) return f;
  return f.json.success === true ? done(id)
    : Promise.resolve(marketingRefuse("platform-error", "Meta did not "
      + "confirm the publication"));
}

/** Publishes one post to the Page; resumes from the steps noted. */
export async function fbPublish(ctx: MetaCtx, client: string, s: Session,
  p: MarketingPost, x: Extra, steps: Steps): Ans<Done> {
  ctx = classed(ctx, p.rateClass, p.holds);
  const c: Cx = { ctx, client, token: s.pageToken, page: s.page, steps, x,
    p, w: { client, platform: "facebook" } };
  const k = p.kind, first = p.media[0];
  if (steps.pending()) return outcomeUnknown();
  if (p.media.length === 0 && k === "text") {
    return fed(await sendOnce(steps, "feed", () => post(c,
      `${s.page}/feed`, opt({ message: p.words, link: x.link,
        place: x.location }))));
  }
  if (k === "story") return no("Facebook: no way to publish a story was "
    + "read on Meta's pages");
  if (k === "short-video" && first) return reel(c);
  if (k === "long-video" && first) return film(c);
  if (["image", "infographic", "testimonial", "carousel"].includes(k)
    && first) return pictures(c);
  return no(`Facebook: no way to publish "${k}" was read on Meta's pages`);
}

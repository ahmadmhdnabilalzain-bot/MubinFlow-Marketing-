// Publishing to TikTok: a film (pulled from an address or sent in
// chunks), one photo or several (pulled from addresses), directly or
// as a draft in the creator's inbox. The pages (read 2026-12-07)
// are in `pages.ts`. Each step is noted in the ledger, so a call that
// stopped part-way resumes and a repeat never starts a second post.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isPublishId, type Ans, type Json } from "./api";
import type { TtCtx } from "./ctx";
import type { Steps } from "./ledger";
import { addressOf, chunkPlan, filmOf } from "./media";
import type { Plan } from "./plan";
import type { Session } from "./session";
import { isUploadUrl, keepAddress, sendFilm } from "./upload";

const LEVEL_FLAGS = { comment: "comment_disabled", duet: "duet_disabled",
  stitch: "stitch_disabled" } as const;
const sleepOf = (ctx: TtCtx) => ctx.o.sleep
  ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

/** What the creator may do, asked of TikTok as the rules require
 * before a direct post; the plan is refused if it asks for more. */
async function creator(ctx: TtCtx, client: string, s: Session,
  p: Plan): Ans<{ maxSeconds?: number; nickname?: string }> {
  const r = await send(ctx, { client }, s.access, { method: "POST",
    path: "/v2/post/publish/creator_info/query/" });
  if (!r.ok) return r;
  const d = r.json.data ?? {};
  const options: unknown[] = Array.isArray(d.privacy_level_options)
    ? d.privacy_level_options : [];
  if (!options.includes(p.privacy)) return marketingRefuse(
    "invalid-input", `privacy ${p.privacy} is not among the creator's `
    + `options (${options.join(", ")})`);
  const asked: [keyof typeof LEVEL_FLAGS, boolean][] = [
    ["comment", p.comment], ["duet", p.media === "video" && p.duet],
    ["stitch", p.media === "video" && p.stitch]];
  const off = asked.find(([k, on]) => on && d[LEVEL_FLAGS[k]] === true);
  if (off) return marketingRefuse("invalid-input", `${off[0]} is turned `
    + "off in the creator's TikTok settings");
  return marketingOk({ ...(Number.isFinite(d.max_video_post_duration_sec)
    ? { maxSeconds: d.max_video_post_duration_sec } : {}),
  ...(typeof d.creator_nickname === "string"
    ? { nickname: d.creator_nickname.slice(0, 100) } : {}) });
}

const commercial = (p: Plan) => ({
  brand_content_toggle: p.disclosure === "branded"
    || p.disclosure === "both",
  brand_organic_toggle: p.disclosure === "own-brand"
    || p.disclosure === "both" });

/** The body and path to start a film. */
function filmInit(p: Plan, source: object) {
  const direct = p.mode === "direct";
  return { path: direct ? "/v2/post/publish/video/init/"
    : "/v2/post/publish/inbox/video/init/", json: {
    ...(direct ? { post_info: { privacy_level: p.privacy,
      ...(p.title ? { title: p.title } : {}),
      disable_comment: !p.comment, disable_duet: !p.duet,
      disable_stitch: !p.stitch, ...commercial(p),
      ...(p.aigc ? { is_aigc: true } : {}),
      ...(p.coverMs !== undefined
        ? { video_cover_timestamp_ms: p.coverMs } : {}) } } : {}),
    source_info: source } };
}

/** The body to start a photo post. */
function photoInit(p: Plan, urls: string[]) {
  const direct = p.mode === "direct";
  return { path: "/v2/post/publish/content/init/", json: {
    post_info: { ...(p.title ? { title: p.title } : {}),
      ...(p.description ? { description: p.description } : {}),
      ...(direct ? { privacy_level: p.privacy,
        disable_comment: !p.comment, auto_add_music: p.autoMusic,
        ...commercial(p) } : {}) },
    source_info: { source: "PULL_FROM_URL", photo_cover_index:
      p.coverIndex, photo_images: urls },
    post_mode: direct ? "DIRECT_POST" : "MEDIA_UPLOAD",
    media_type: "PHOTO", ...(p.aigc ? { is_aigc: true } : {}) } };
}

type Started = { publishId: string };
/** How a refusal begins when TikTok may still have taken the call. */
const UNSURE = ["TikTok gave no answer", "TikTok failed",
  "TikTok's answer was not JSON"];
const unknownInit = () => marketingRefuse("platform-error",
  "outcome unknown: look at the account");

type Film = { path: string; size: number; done: () => void };

/** Starts the post (once) and sends a film from disk, chunk by chunk,
 * where needed; the film's local copy is removed after. */
async function start(ctx: TtCtx, client: string, s: Session, p: Plan,
  steps: Steps): Ans<Started> {
  const known = steps.get("publishId");
  const video = p.media === "video";
  const urls: string[] = [];
  let film: Film | undefined;
  if (video && p.transfer === "upload") {
    const b = await filmOf(ctx, client, p.files[0]!);
    if (!b.ok) return b;
    film = b;
  } else if (!known) {
    for (const f of p.files) {
      const a = await addressOf(ctx, client, video ? "video" : "image", f);
      if (!a.ok) return a;
      urls.push(a.url);
    }
  }
  try { return await begin(ctx, client, s, p, steps, urls, film); }
  finally { film?.done(); }
}

async function begin(ctx: TtCtx, client: string, s: Session, p: Plan,
  steps: Steps, urls: string[], film: Film | undefined): Ans<Started> {
  const known = steps.get("publishId");
  const video = p.media === "video";
  const plan = film ? chunkPlan(film.size, ctx.o.chunkBytes
    ?? 32_000_000) : undefined;
  if (typeof plan === "string") return marketingRefuse("invalid-input",
    plan);
  if (!known) {
    const source = film && plan ? { source: "FILE_UPLOAD",
      video_size: film.size, chunk_size: plan.chunk,
      total_chunk_count: plan.count } : { source: "PULL_FROM_URL",
      video_url: urls[0] };
    const init = video ? filmInit(p, source) : photoInit(p, urls);
    // A pull or a photo post publishes on its own once taken: with no
    // answer it is never started again. An upload sends nothing yet.
    if (!film && steps.get("init") === "1") return unknownInit();
    if (!film) await steps.set("init", "1");
    const r = await send(ctx, { client }, s.access, { method: "POST",
      ...init });
    if (!r.ok) {
      if (!film && !UNSURE.some((u) => r.message.startsWith(u))) {
        await steps.set("init", "0");
      }
      return r;
    }
    const id = r.json.data?.publish_id;
    if (!isPublishId(id)) return film ? marketingRefuse("platform-error",
      "TikTok gave no usable publish id") : unknownInit();
    await steps.set("publishId", id);
    if (film) {
      const url = r.json.data?.upload_url;
      if (!isUploadUrl(url)) return marketingRefuse("platform-error",
        "TikTok gave no usable upload address");
      const kept = await keepAddress(ctx, client, url, steps);
      if (!kept.ok) return kept;
    }
  }
  if (film && plan) {
    const up = await sendFilm(ctx, client, film, p.files[0]!, plan, steps);
    if (!up.ok) return up;
  }
  return marketingOk({ publishId: steps.get("publishId")! });
}

/** One look at a post's status. A big id is kept as text: the page
 * gives post ids as 64-bit numbers. */
export async function statusOf(ctx: TtCtx, client: string, token: string,
  publishId: string): Ans<{ data: Json }> {
  const r = await send(ctx, { client }, token, { method: "POST",
    path: "/v2/post/publish/status/fetch/", json: { publish_id:
      publishId }, text: (t) => t.replace(
      /("publicaly_available_post_id"\s*:\s*\[)([^\]]*)\]/,
      (_m, a: string, b: string) => `${a}${b.replace(/\d+/g,
        (n) => `"${n}"`)}]`) });
  return r.ok ? marketingOk({ data: r.json.data ?? {} }) : r;
}

/** Waits for the post's outcome, looking at most `polls.max` times. */
async function settle(ctx: TtCtx, client: string, s: Session, p: Plan,
  id: string): Ans<Record<string, unknown>> {
  const polls = ctx.o.polls ?? { max: 6, everyMs: 5000 };
  for (let i = 0; i < polls.max; i += 1) {
    if (i > 0) await sleepOf(ctx)(polls.everyMs);
    const r = await statusOf(ctx, client, s.access, id);
    if (!r.ok) return r;
    const d = r.data;
    const ids = (Array.isArray(d.publicaly_available_post_id)
      ? d.publicaly_available_post_id : []).map(String)
      .filter((x: string) => /^\d{1,30}$/.test(x));
    if (d.status === "PUBLISH_COMPLETE") return marketingOk({
      platformPostId: ids[0] ?? id, status: "published",
      publishId: id, publicPostIds: ids,
      postIdPending: ids.length === 0 });
    if (d.status === "SEND_TO_USER_INBOX") return marketingOk({
      platformPostId: id, status: "awaiting-holder-confirmation",
      publishId: id });
    if (d.status === "FAILED") return marketingRefuse("platform-error",
      `TikTok said: the post failed: ${String(d.fail_reason ?? "no "
      + "reason given").slice(0, 100)}`);
  }
  return marketingRefuse("platform-error", "TikTok is still processing "
    + `publish id ${id}; repeat the call with the same key to look again`);
}

/** Where the AI label stands (the pages, read 2026-12-20): a direct
 * film and either photo mode carry `is_aigc`; the draft-film page has
 * no such field, so the holder must label that draft in TikTok. */
export function aiLabelOf(p: Plan): "sent" | "holder-must-label"
  | "not-asked" {
  if (!p.aigc) return "not-asked";
  return p.media === "video" && p.mode !== "direct"
    ? "holder-must-label" : "sent";
}

/** Publishes one post. */
export async function tiktokPublish(ctx: TtCtx, client: string,
  s: Session, _post: MarketingPost, p: Plan, steps: Steps):
  Ans<Record<string, unknown>> {
  ctx = classed(ctx, _post.rateClass, _post.holds);
  let creatorNote: Record<string, unknown> = {};
  if (p.mode === "direct" && !steps.get("publishId")) {
    const c = await creator(ctx, client, s, p);
    if (!c.ok) return c;
    creatorNote = { creatorMaxSeconds: c.maxSeconds ?? null };
  }
  const st = await start(ctx, client, s, p, steps);
  if (!st.ok) return st;
  const out = await settle(ctx, client, s, p, st.publishId);
  return out.ok ? marketingOk({ ...out, ...creatorNote,
    aiLabel: aiLabelOf(p) }) : out;
}

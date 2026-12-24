// Publishing a film: a long film or a Short, with its cover and, if
// asked, its time. Each step taken is noted, so a repeat of the call
// goes on from there and never uploads twice. A Short is an ordinary
// upload (the pages show no field that makes one); YouTube decides
// from the film's length and shape.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { MarketingPost } from "@payroll/contract";
import { send, type Ans } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import type { Steps } from "./ledger";
import { bytesOf, filmOf, kindOfFile, typeOf } from "./media";
import { extrasOf, videoBody, type Extra } from "./plan";
import { authed } from "./session";
import { upload } from "./upload";

type Done = { platformPostId: string; status: "published";
  privacyStatus: string; scheduledFor?: string; coverSet: boolean;
  coverProblem?: string;
  aiLabel: "sent" | "not-asked" };
const no = (m: string) => marketingRefuse("operation-not-offered", m);
const PROFILE = { "short-video": "youtube.short",
  "long-video": "youtube.long-film" } as const;
const COVER = { "short-video": "youtube.short-thumbnail",
  "long-video": "youtube.thumbnail" } as const;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Looks at the film until YouTube says it has been processed (a
 * Short's cover can be set only then, the thumbnails page). */
async function processed(ctx: YtCtx, client: string, token: string,
  id: string): Ans<object> {
  const max = ctx.o.polls?.max ?? 6, every = ctx.o.polls?.everyMs ?? 10_000;
  for (let i = 0; i < max; i++) {
    if (i > 0) await (ctx.o.sleep ?? sleep)(every);
    const r = await send(ctx, { client, platform: PLATFORM }, token, {
      method: "GET", url: `${HOST.data}/videos`,
      query: { part: "processingDetails", id } });
    if (!r.ok) return r;
    const s = r.json.items?.[0]?.processingDetails?.processingStatus;
    if (s === "succeeded") return marketingOk();
    if (s === "failed" || s === "terminated") return marketingRefuse(
      "platform-error", `YouTube said: the film's processing ${s}`);
  }
  return marketingRefuse("platform-error", "the Short is still being "
    + "processed by YouTube, so its cover is not set yet; repeat the call "
    + "with its key to set it");
}

async function cover(ctx: YtCtx, client: string, token: string,
  id: string, kind: keyof typeof PROFILE, file: string, steps: Steps):
  Ans<{ problem?: string }> {
  if (steps.get("cover")) return marketingOk({});
  const b = await bytesOf(ctx, client, COVER[kind], "image", file);
  if (!b.ok) return b;
  if (kind === "short-video") {
    const p = await processed(ctx, client, token, id);
    if (!p.ok) return p;
  }
  const r = await send(ctx, { client, platform: PLATFORM }, token, {
    method: "POST", url: `${HOST.thumb}/thumbnails/set`,
    query: { videoId: id }, bytes: { data: b.bytes, type: typeOf(file) } });
  // Asked to wait: the key is left open, so a repeat after the wait
  // sets the cover alone (the film's steps are kept).
  if (!r.ok && r.code === "rate-limited") return marketingRefuse(
    "rate-limited", `the film is up (${id}), its cover is not set yet; `
    + `repeat the call with its key to set it. ${r.message}`);
  // The film is up: YouTube refusing the cover is said beside it, so
  // nobody takes the publication for failed and uploads it again.
  // A token that ran out is renewed and the cover sent again.
  if (!r.ok) return r.code !== "token-lapsed"
    && r.message.startsWith("YouTube said:")
    ? marketingOk({ problem: r.message }) : r;
  await steps.set("cover", "1");
  return marketingOk({});
}

/** Publishes one film; resumes from the steps noted. */
export async function ytPublish(ctx: YtCtx, client: string,
  post: MarketingPost, nowMs: number, steps: Steps): Ans<Done> {
  ctx = classed(ctx, post.rateClass, post.holds);
  const kind = post.kind;
  if (kind !== "short-video" && kind !== "long-video") return no(
    `YouTube: the pages read offer no way to publish "${kind}" through `
    + "the API; only films and Shorts");
  const file = post.media[0];
  if (post.media.length !== 1 || !file || kindOfFile(file) !== "video") {
    return marketingRefuse("invalid-input", "a film is one video file");
  }
  const x: Extra | string = extrasOf(post, nowMs);
  if (typeof x === "string") return marketingRefuse("invalid-input",
    `platform field ${x}`);
  // Files are read and checked before the first request is sent.
  const film = await filmOf(ctx, client, PROFILE[kind], file);
  if (!film.ok) return film;
  try { return await publishFilm(ctx, client, kind, file, x, film, steps); }
  finally { film.done(); }
}

async function publishFilm(ctx: YtCtx, client: string,
  kind: "short-video" | "long-video", file: string, x: Extra,
  film: { path: string; size: number }, steps: Steps): Ans<Done> {
  if (x.cover) {
    const c = await bytesOf(ctx, client, COVER[kind], "image", x.cover);
    if (!c.ok) return c;
  }
  return authed(ctx, client, async (token) => {
    const up = await upload(ctx, { client, token, file: film,
      type: typeOf(file), body: videoBody(x), steps,
      ...(x.notify === undefined ? {} : { notify: x.notify }) });
    if (!up.ok) return up;
    let problem: string | undefined;
    if (x.cover) {
      const c = await cover(ctx, client, token, up.id, kind, x.cover,
        steps);
      if (!c.ok) return c;
      problem = c.problem;
    }
    return marketingOk({ platformPostId: up.id,
      status: "published" as const, privacyStatus: x.privacy,
      ...(x.publishAt ? { scheduledFor: x.publishAt } : {}),
      coverSet: Boolean(x.cover) && !problem,
      ...(problem ? { coverProblem: problem } : {}),
      aiLabel: x.synthetic === undefined ? "not-asked" as const
        : "sent" as const });
  });
}

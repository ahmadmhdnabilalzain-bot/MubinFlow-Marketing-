// Posting and removing, from the Profile Asset Management page (read
// 2026-12-07): a Spotlight (`POST .../spotlights`, schedulable up to
// 30 days ahead), a Story (`POST .../stories`; the answer gives no id)
// and a Saved Story (`POST .../saved_stories`). Removing: a Spotlight
// and a Saved Story have a DELETE; no page shows one for a Story.
import { classed } from "../../../tools/lib/frame-rate.mjs";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import {
  biz, isSpotlightId, isUuid, send, type Ans, type Json, type Who,
} from "./api";
import type { SnapCtx } from "./ctx";
import type { Steps } from "./ledger";
import { bytesOf, upload } from "./media";
import type { Plan } from "./plan";
import { liveSession } from "./session";

const AGAIN = ["rate-limited", "token-lapsed", "not-linked"];

/** The body of each kind of post: the page's field names. */
export function bodyOf(p: Plan, media: string): Json {
  const over = {
    ...(p.link ? { link: p.link } : {}),
    ...(p.placement ? { link_sticker_placement: p.placement } : {}),
    ...(p.stickerText ? { link_sticker_text: p.stickerText } : {}),
    ...(p.caption ? { captions: [{ text: p.caption,
      ...(p.captionY === undefined ? {} : { center_y: p.captionY }) }] }
      : {}) };
  if (p.dest === "saved-story") return { saved_stories: [{ title: p.title,
    snap_sources: [{ media_id: media }] }] };
  if (p.dest === "story") return { media_id: media, ...over,
    ...(p.ttl ? { customized_ttl: { ttl: p.ttl } } : {}) };
  return { media_id: media, locale: p.locale, ...over,
    ...(p.description ? { description: p.description } : {}),
    ...(p.goLive ? { go_live_timestamp: p.goLive } : {}) };
}

const PATH = { spotlight: "spotlights", story: "stories",
  "saved-story": "saved_stories" } as const;

/** What Snapchat's answer gives as the post's id. */
function idOf(p: Plan, media: string, j: Json): string | undefined {
  if (p.dest === "story") return `media:${media}`;
  if (p.dest === "spotlight") {
    return isSpotlightId(j.spotlight_id) ? j.spotlight_id : undefined;
  }
  const s = j.saved_stories?.[0];
  return s?.sub_request_status === "SUCCESS" && isUuid(s.saved_story?.id)
    ? `saved:${s.saved_story.id}` : undefined;
}

async function post(ctx: SnapCtx, who: Who, token: string,
  profile: string, p: Plan, media: string, steps: Steps) {
  await steps.set("sent", "1");
  const r = await send(ctx, who, token, { method: "POST",
    url: biz(["v1", "public_profiles", profile, PATH[p.dest]]),
    json: bodyOf(p, media) });
  if (!r.ok && AGAIN.includes(r.code)) await steps.set("sent", "");
  if (!r.ok) return r;
  const id = idOf(p, media, r.json);
  return id ? marketingOk({ platformPostId: id, status: "published" as
    const, ...(p.goLive ? { scheduledFor: p.goLive } : {}) })
    : marketingRefuse("platform-error", "Snapchat's answer gave no id "
      + "for the post");
}

/** One keyed publish: check, renew the token, upload once, post once. */
export async function snapPublish(ctx: SnapCtx, client: string,
  mk: MarketingPost, p: Plan, steps: Steps): Ans<object> {
  ctx = classed(ctx, mk.rateClass, mk.holds);
  const bytes = await bytesOf(ctx, client, mk.kind, p.file);
  if (!bytes.ok) return bytes;
  const live = await liveSession(ctx, client);
  if (!live.ok) return live;
  const who = { client, platform: "snapchat" };
  const { access, profile } = live.session;
  let media = steps.get("media");
  if (!media) {
    const up = await upload(ctx, who, access, profile, p.fileKind,
      `post-${mk.id.slice(0, 8)}`, bytes.bytes);
    if (!up.ok) return up;
    media = up.mediaId;
    await steps.set("media", media);
  }
  if (steps.get("sent")) return marketingRefuse("platform-error",
    "an earlier attempt sent the post and its answer was not seen; look "
    + "at the profile before sending it again");
  return post(ctx, who, access, profile, p, media, steps);
}

/** Removes a Spotlight or a Saved Story. */
export async function snapRemove(ctx: SnapCtx, client: string,
  id: string): Ans<object> {
  const saved = id.startsWith("saved:");
  const raw = saved ? id.slice(6) : id;
  if (id.startsWith("media:")) return marketingRefuse(
    "operation-not-offered", "no page shows a way to remove a Story");
  if (saved ? !isUuid(raw) : !isSpotlightId(raw)) {
    return marketingRefuse("invalid-input", "post id");
  }
  const live = await liveSession(ctx, client);
  if (!live.ok) return live;
  const r = await send(ctx, { client, platform: "snapchat" },
    live.session.access, { method: "DELETE", url: biz(["v1",
      "public_profiles", live.session.profile,
      saved ? "saved_stories" : "spotlights", raw]) });
  return r.ok ? marketingOk() : r;
}

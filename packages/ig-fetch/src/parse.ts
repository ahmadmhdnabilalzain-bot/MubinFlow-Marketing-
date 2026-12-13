// Reads one media node in the shape of Instagram's mobile struct, the
// one Instaloader's from_iphone_struct and _normalize_post_data read:
// media_type 1 picture, 2 video, 8 carousel; image_versions2;
// video_versions; carousel_media; caption.text. Our own code.
import type { MediaRef } from "@payroll/marketing-ig-study";
import type { PostDetail } from "./types";

type Json = Record<string, any>; // eslint-disable-line

const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const str = (v: unknown): string | null =>
  typeof v === "string" && v ? v : null;

export function hashtags(caption: string): string[] {
  const out = new Set<string>();
  for (const m of caption.matchAll(/#([\p{L}\p{N}_]+)/gu)) {
    out.add((m[1] ?? "").toLowerCase());
  }
  return [...out];
}

/** Best picture: the widest candidate. */
function bestImage(n: Json): string | null {
  const c: Json[] = n?.image_versions2?.candidates ?? [];
  if (!c.length) return null;
  const w = (x: Json) => num(x.width) ?? 0;
  return str([...c].sort((a, b) => w(b) - w(a))[0]?.url);
}

/** Best video: the largest by pixels (Instaloader takes the first). */
function bestVideo(n: Json): string | null {
  const v: Json[] = n?.video_versions ?? [];
  if (!v.length) return null;
  const px = (x: Json) => (num(x.width) ?? 0) * (num(x.height) ?? 0);
  return str([...v].sort((a, b) => px(b) - px(a))[0]?.url);
}

function mediaOf(n: Json): MediaRef | null {
  if (n.media_type === 2) {
    const url = bestVideo(n);
    return url ? { url, type: "video" } : null;
  }
  const url = bestImage(n);
  return url ? { url, type: "image" } : null;
}

export function musicOf(n: Json): PostDetail["music"] {
  const cm: Json | undefined = n.clips_metadata;
  const asset = cm?.music_info?.music_asset_info;
  const title = str(asset?.title);
  if (title) return { title, artist: str(asset?.display_artist) ?? "" };
  if (cm?.original_sound_info || cm?.audio_type === "original_sounds") {
    return "original audio";
  }
  return null;
}

export function parseMedia(n: Json): PostDetail | null {
  const code = str(n.code);
  const id = str(String(n.pk ?? n.id ?? ""));
  if (!code || !id || ![1, 2, 8].includes(n.media_type)) return null;
  const kids: Json[] = n.carousel_media ?? [];
  const media = n.media_type === 8
    ? kids.map(mediaOf).filter((m): m is MediaRef => m !== null)
    : [mediaOf(n)].filter((m): m is MediaRef => m !== null);
  const caption = str(n.caption?.text) ?? "";
  return {
    id, kind: n.media_type === 8 ? "carousel"
      : n.media_type === 2 ? "video" : "image",
    takenAt: new Date((num(n.taken_at) ?? 0) * 1000).toISOString(),
    caption, likes: num(n.like_count), comments: num(n.comment_count),
    views: num(n.play_count) ?? num(n.view_count), media,
    url: `https://www.instagram.com/p/${code}/`,
    coverUrl: bestImage(n), music: musicOf(n),
    durationS: num(n.video_duration),
    width: num(n.original_width), height: num(n.original_height),
    location: str(n.location?.name), hashtags: hashtags(caption),
    pinned: Boolean(n.timeline_pin_info || n.pinned_for_users?.length),
  };
}

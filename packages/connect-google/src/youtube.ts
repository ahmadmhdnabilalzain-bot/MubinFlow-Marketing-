// The public figures port for `youtube`, from the YouTube Data API v3,
// read on 2026-12-06 at
// https://developers.google.com/youtube/v3/docs/channels/list (and
// the playlistItems and videos pages): channels.list by handle, the
// uploads playlist from contentDetails.relatedPlaylists.uploads,
// playlistItems.list for the ids, videos.list for the figures. The
// pages show the key only as `key=`, so this adapter refuses unless
// the host sets `headerRead.youtube` after the live proof.
import {
  marketingPublicHandleOf, type MarketingNotRead as NotRead,
  type MarketingPublicPost,
} from "@payroll/contract";
import {
  marketingOk, type MarketingPublicFigures,
} from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { createDoor, type GoogleOptions } from "./call";
import { clean } from "./clean";
import { openKey } from "./keys";
import { HEADER_READ } from "./limits";
import { seconds, count } from "./yt-read";

const API = "https://www.googleapis.com/youtube/v3";
const VIDEO = /^[A-Za-z0-9_-]{1,32}$/;
const HANDLE = /^[A-Za-z0-9._-]{3,30}$/;
const SOURCE = { kind: "youtube-data" } as const;
const q = encodeURIComponent;
const reader = (door: ReturnType<typeof createDoor>): Read => {
  const d = door.begin();
  return (u) => d.get("youtube", u);
};

const SIG: NotRead = { what: "exact followers", why: "YouTube rounds "
  + "the subscriber count down to three significant figures" };

export function youtubeFigures(o: GoogleOptions & {
  now: () => string;
  /** Read figures from `videos:batchGetStats`, a bucket of its own
   * (the shared units are not spent); it gives no title. */
  batchStats?: boolean }): MarketingPublicFigures {
  const door = createDoor(o);
  const only = (p: string, h: string) => p !== "youtube"
    ? refuse("not-offered", `youtube figures serve youtube, not ${p}`)
    : HANDLE.test(h.replace(/^@/, "")) ? null
      : refuse("invalid-input", "the handle is not a YouTube handle");
  const channel = async (read: Read, h: string) => read(`${API}/channels?part=`
    + `snippet,statistics,contentDetails&forHandle=${q("@"
      + h.replace(/^@/, ""))}`);
  return {
    // YouTube is read where the key is stored and its header proved.
    can: async (_c, p) => p === "youtube" && (o.relay !== undefined
      || ((o.headerRead?.youtube ?? HEADER_READ.youtube.read) === true
        && (await openKey(o.keys, "youtube")).ok)),
    account: async (_c, a) => {
      const bad = only(a.platform, a.handle); if (bad) return bad;
      const r = await channel(reader(door), a.handle);
      if (!r.ok) return r;
      const ch = r.json.items?.[0];
      if (!ch) return refuse("not-found", "no channel has that handle");
      return marketingOk({ account: account(ch, a.handle, o.now()) });
    },
    posts: async (_c, a) => {
      const bad = only(a.platform, a.handle); if (bad) return bad;
      if (!(a.max >= 1)) return refuse("invalid-input", "max is 1 or more");
      const read = reader(door);
      const r = await channel(read, a.handle);
      if (!r.ok) return r;
      const up = clean(r.json.items?.[0]?.contentDetails
        ?.relatedPlaylists?.uploads, 64);
      if (!VIDEO.test(up)) return refuse("not-found",
        "no uploads playlist was given");
      return films(read, up, a, o.now(), o.batchStats === true);
    },
  };
}

function account(ch: any, handle: string, readAt: string) {
  const s = ch.statistics ?? {};
  const h = marketingPublicHandleOf(handle);
  const notRead: NotRead[] = [{ what: "following", why: "the channels "
    + "resource gives no figure for it" }, { what: "verified", why:
    "the channels resource gives no figure for it" }];
  const hidden = s.hiddenSubscriberCount === true;
  const followers = hidden ? undefined : count(s.subscriberCount);
  if (followers === undefined) notRead.push({ what: "followers",
    why: hidden ? "the channel hides its subscriber count"
      : "the answer did not carry it" }); else notRead.push(SIG);
  const posts = count(s.videoCount);
  if (posts === undefined) notRead.push({ what: "postCount",
    why: "the answer did not carry it" });
  return { platform: "youtube" as const, handle: h,
    address: `https://www.youtube.com/@${h}`,
    ...(clean(ch.snippet?.title, 200) ? { nameData: clean(
      ch.snippet.title, 200) } : {}),
    ...(followers === undefined ? {} : { followers }),
    ...(posts === undefined ? {} : { postCount: posts }),
    readAt, source: SOURCE, notRead };
}

type Read = (u: string) => Promise<any>;
type Span = { handle: string; since: string; max: number };

async function uploadIds(read: Read, list: string, max: number) {
  const ids: string[] = [];
  let token = "";
  let more = true;
  const seen = new Set<string>();
  while (more && ids.length < max) {
    const r = await read(`${API}/playlistItems?part=contentDetails`
      + `&playlistId=${q(list)}&maxResults=${Math.min(50,
        max - ids.length)}${token ? `&pageToken=${q(token)}` : ""}`);
    if (!r.ok) return r;
    for (const it of r.json.items ?? []) {
      const id = it.contentDetails?.videoId;
      if (typeof id === "string" && VIDEO.test(id) && ids.length < max) {
        ids.push(id);
      }
    }
    token = r.json.nextPageToken ?? "";
    // a token seen before reads the same pages for ever
    if (seen.has(token)) {
      return refuse("provider-error", "YouTube gave the same page token "
        + "twice; no list of films is given");
    }
    if (token) seen.add(token);
    more = token !== "";
  }
  return { ok: true as const, ids, more };
}

async function films(read: Read, list: string, a: Span, readAt: string,
  batch = false) {
  const up = await uploadIds(read, list, a.max);
  if (!up.ok) return up;
  const posts: MarketingPublicPost[] = [];
  for (let i = 0; i < up.ids.length; i += 50) {
    const ids = up.ids.slice(i, i + 50).map(q).join(",");
    const r = await read(batch
      ? `${API}/videos:batchGetStats?part=snippet,statistics,`
        + `contentDetails&id=${ids}`
      : `${API}/videos?part=snippet,statistics,contentDetails&id=${ids}`);
    if (!r.ok) return r;
    for (const v of r.json.items ?? []) {
      const p = post(v, a.handle, readAt);
      if (p && p.postedAt >= a.since) posts.push(p);
    }
  }
  const notRead: NotRead[] = [{ what: "shares, saves",
    why: "the videos resource gives neither" }];
  if (batch) notRead.push({ what: "titles", why: "batchGetStats "
    + "gives no title" });
  return marketingOk({ posts, complete: !up.more, notRead });
}

function post(v: any, handle: string, readAt: string):
MarketingPublicPost | null {
  if (typeof v.id !== "string" || !VIDEO.test(v.id)) return null;
  const at = clean(v.snippet?.publishedAt ?? v.snippet?.publishTime, 40);
  if (!at || !Number.isFinite(Date.parse(at))) return null;
  const st = v.statistics ?? {};
  const likes = count(st.likeCount);
  const comments = count(st.commentCount);
  const views = count(st.viewCount);
  const secs = seconds(v.contentDetails?.duration);
  return { platform: "youtube", handle: marketingPublicHandleOf(handle),
    id: v.id, address: `https://www.youtube.com/watch?v=${v.id}`,
    postedAt: at, kind: "video",
    ...(likes === undefined ? {} : { likes }),
    ...(comments === undefined ? {} : { comments }),
    ...(views === undefined ? {} : { views }),
    ...(secs === undefined ? {} : { seconds: secs }),
    ...(clean(v.snippet?.title, 200) ? { captionData: clean(
      v.snippet.title, 200) } : {}),
    readAt, source: SOURCE };
}
